const prisma = require('../config/prisma');
const geminiService = require('./geminiService');

exports.processScan = async (businessId, files, userId) => {
  // 1. Create ScanImport record
  const scanImport = await prisma.scanImport.create({
    data: {
      businessId,
      sourceType: files.length > 1 ? 'MULTI_FILE_UPLOAD' : 'FILE_UPLOAD',
      fileName: files.length === 1 ? files[0].originalname : `${files.length} files`,
      fileType: files.length === 1 ? files[0].mimetype : 'multiple',
      fileSize: files.reduce((acc, file) => acc + file.size, 0),
      status: 'PROCESSING',
      createdBy: userId,
    }
  });

  try {
    // 2. Send to Gemini
    const extractedData = await geminiService.extractInvoices(files);
    const documents = extractedData.documents || [];

    // 3. Process and save all data in a single transaction
    const createdBills = await prisma.$transaction(async (tx) => {
      const bills = [];

      for (const doc of documents) {
        // Supplier Matching or Creation
        let supplier = null;
        if (doc.supplier.gstin) {
          supplier = await tx.supplier.findFirst({ where: { businessId, gstin: doc.supplier.gstin } });
        }
        if (!supplier && doc.supplier.name) {
          supplier = await tx.supplier.findFirst({ 
            where: { businessId, name: { equals: doc.supplier.name, mode: 'insensitive' } } 
          });
        }
        if (!supplier) {
          supplier = await tx.supplier.create({
            data: {
              businessId,
              name: doc.supplier.name,
              gstin: doc.supplier.gstin || null,
              phone: doc.supplier.phone || null,
              address: doc.supplier.address || null
            }
          });
        }

        // Process Items (Product matching/creation)
        const processedItems = [];
        for (const item of doc.items) {
          let product = await tx.product.findFirst({
            where: { businessId, name: { equals: item.productName, mode: 'insensitive' } }
          });

          if (!product) {
            let categoryId = null;
            if (item.category) {
              let category = await tx.category.findFirst({
                where: { businessId, name: { equals: item.category, mode: 'insensitive' } }
              });
              if (!category) {
                category = await tx.category.create({
                  data: { businessId, name: item.category }
                });
              }
              categoryId = category.id;
            }

            product = await tx.product.create({
              data: {
                businessId,
                name: item.productName,
                sku: item.sku || null,
                barcode: item.barcode || null,
                unit: item.unit || null,
                categoryId: categoryId
              }
            });
          }

          processedItems.push({
            productId: product.id,
            quantity: parseFloat(item.quantity) || 0,
            unit: item.unit || null,
            unitPrice: parseFloat(item.unitPrice) || 0,
            discountPercent: parseFloat(item.discountPercent) || 0,
            discountAmount: parseFloat(item.discount) || 0,
            taxPercent: parseFloat(item.taxPercent) || 0,
            taxAmount: parseFloat(item.taxAmount) || 0,
            lineTotal: parseFloat(item.lineTotal) || 0
          });
        }

        // Create the Purchase Bill
        const bill = await tx.purchaseBill.create({
          data: {
            businessId,
            supplierId: supplier.id,
            scanImportId: scanImport.id,
            invoiceNumber: doc.invoice?.invoiceNumber || null,
            invoiceDate: doc.invoice?.invoiceDate ? new Date(doc.invoice.invoiceDate) : new Date(),
            dueDate: doc.invoice?.dueDate ? new Date(doc.invoice.dueDate) : null,
            subtotal: parseFloat(doc.summary?.subtotal) || 0,
            discount: parseFloat(doc.summary?.discount) || 0,
            tax: parseFloat(doc.summary?.tax) || 0,
            roundOff: parseFloat(doc.summary?.roundOff) || 0,
            totalAmount: parseFloat(doc.summary?.grandTotal) || 0,
            status: 'CONFIRMED',
            createdBy: userId,
            items: {
              create: processedItems
            }
          },
          include: {
            supplier: true,
            items: {
              include: { product: true }
            }
          }
        });
        bills.push(bill);
      }

      // Update ScanImport status inside the transaction
      await tx.scanImport.update({
        where: { id: scanImport.id },
        data: { 
          status: 'COMPLETED',
          documentCount: documents.length 
        }
      });

      return bills;
    });

    return { 
      message: 'Bills processed and saved successfully', 
      scanImportId: scanImport.id,
      documents: documents, // return documents just in case the frontend still expects them
      bills: createdBills 
    };
  } catch (error) {
    console.error("Scan processing failed:", error);
    await prisma.scanImport.update({
      where: { id: scanImport.id },
      data: { status: 'FAILED' }
    });
    throw error;
  }
};

// Keeping confirmScan for backward compatibility if needed, 
// but it is no longer required as processScan does everything.
exports.confirmScan = async (businessId, scanImportId, documents, userId) => {
  return { message: 'Already processed during scan' };
};
