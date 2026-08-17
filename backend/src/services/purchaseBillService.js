const prisma = require('../config/prisma');

exports.getAllBills = async (businessId, query) => {
  const { search, page = 1, limit = 20, status } = query || {};
  const skip = (page - 1) * limit;

  const where = {
    businessId,
  };
  
  if (status) {
    where.status = status;
  }

  if (search) {
    where.OR = [
      { invoiceNumber: { contains: search, mode: 'insensitive' } },
      { supplier: { name: { contains: search, mode: 'insensitive' } } }
    ];
  }

  const [bills, total] = await Promise.all([
    prisma.purchaseBill.findMany({
      where,
      include: { 
        supplier: true,
        _count: {
          select: { items: true }
        }
      },
      skip,
      take: Number(limit),
      orderBy: { invoiceDate: 'desc' }
    }),
    prisma.purchaseBill.count({ where })
  ]);

  return { bills, total, page: Number(page), totalPages: Math.ceil(total / limit) };
};

exports.getBillById = async (businessId, id) => {
  return prisma.purchaseBill.findFirst({
    where: { id, businessId },
    include: { 
      supplier: true,
      items: {
        include: { product: true }
      },
      attachments: true
    }
  });
};

exports.createBill = async (businessId, data, userId) => {
  const { supplierId, invoiceNumber, invoiceDate, items } = data;
  
  // Start a transaction if we are creating with items immediately
  return prisma.$transaction(async (tx) => {
    let subtotal = 0;
    
    // Calculate total if items are provided
    if (items && items.length > 0) {
      items.forEach(item => {
        subtotal += item.quantity * item.unitPrice;
      });
    }

    const bill = await tx.purchaseBill.create({
      data: {
        businessId,
        supplierId,
        invoiceNumber,
        invoiceDate: new Date(invoiceDate),
        status: 'DRAFT',
        subtotal,
        totalAmount: subtotal, // For MVP, ignoring tax/discount for immediate calculation
        createdBy: userId,
        items: items ? {
          create: items.map(item => ({
            productId: item.productId,
            quantity: Number(item.quantity),
            unitPrice: Number(item.unitPrice),
            lineTotal: Number(item.quantity) * Number(item.unitPrice)
          }))
        } : undefined
      },
      include: { supplier: true, items: true }
    });

    return bill;
  });
};

exports.confirmBill = async (businessId, id) => {
  return prisma.purchaseBill.updateMany({
    where: { id, businessId, status: 'DRAFT' },
    data: { status: 'CONFIRMED' }
  });
};

exports.cancelBill = async (businessId, id) => {
  return prisma.purchaseBill.updateMany({
    where: { id, businessId },
    data: { status: 'CANCELLED' }
  });
};
