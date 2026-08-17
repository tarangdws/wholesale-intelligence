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

    // 3. Temporarily save the extracted data somewhere so the user can review it.
    // For MVP, we'll return it directly in the API response or save it in a pending state.
    // A better approach is caching it or saving it in a JSON column on ScanImport.
    // Let's add a JSON column or just return it for now.
    
    // We'll update ScanImport status
    await prisma.scanImport.update({
      where: { id: scanImport.id },
      data: {
        status: 'REVIEW',
        documentCount: extractedData.documents ? extractedData.documents.length : 0
      }
    });

    return {
      scanImportId: scanImport.id,
      documents: extractedData.documents || []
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

exports.confirmScan = async (businessId, scanImportId, documents, userId) => {
  const createdBills = [];
  
  // Use sequential processing to handle potential new suppliers/products correctly
  for (const doc of documents) {
    // 1. Supplier Matching or Creation
    let supplier = null;
    if (doc.supplier.gstin) {
      supplier = await prisma.supplier.findFirst({ where: { businessId, gstin: doc.supplier.gstin } });
    }
    if (!supplier && doc.supplier.name) {
      supplier = await prisma.supplier.findFirst({ 
        where: { businessId, name: { equals: doc.supplier.name, mode: 'insensitive' } } 
      });
    }
    if (!supplier) {
      supplier = await prisma.supplier.create({
        data: {
          businessId,
          name: doc.supplier.name,
          gstin: doc.supplier.gstin || null,
          phone: doc.supplier.phone || null,
          address: doc.supplier.address || null
        }
      });
    }

    // 2. Process Items (Product matching/creation)
    const processedItems = [];
    for (const item of doc.items) {
      let product = await prisma.product.findFirst({
        where: { businessId, name: { equals: item.productName, mode: 'insensitive' } }
      });

      if (!product) {
        product = await prisma.product.create({
          data: {
            businessId,
            name: item.productName,
            sku: item.sku || null,
            barcode: item.barcode || null,
            unit: item.unit || null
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

    // 3. Create the Purchase Bill
    const bill = await prisma.purchaseBill.create({
      data: {
        businessId,
        supplierId: supplier.id,
        scanImportId,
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
    createdBills.push(bill);
  }

  // Update ScanImport status
  await prisma.scanImport.update({
    where: { id: scanImportId },
    data: { status: 'COMPLETED' }
  });

  return { message: 'Bills created successfully', bills: createdBills };
};
