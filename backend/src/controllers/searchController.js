const prisma = require('../config/prisma');

exports.globalSearch = async (req, res, next) => {
  try {
    const { q } = req.query;
    const businessId = req.user.businessId;

    if (!q || q.length < 1) {
      return res.json({ products: [], suppliers: [], bills: [] });
    }

    // Run searches concurrently
    const [products, suppliers, bills] = await Promise.all([
      // Product search: name, sku, barcode
      prisma.product.findMany({
        where: {
          businessId,
          status: 'ACTIVE',
          OR: [
            { name: { contains: q, mode: 'insensitive' } },
            { sku: { contains: q, mode: 'insensitive' } },
            { barcode: { contains: q, mode: 'insensitive' } }
          ]
        },
        take: 5
      }),
      
      // Supplier search: name, phone
      prisma.supplier.findMany({
        where: {
          businessId,
          status: 'ACTIVE',
          OR: [
            { name: { contains: q, mode: 'insensitive' } },
            { phone: { contains: q, mode: 'insensitive' } }
          ]
        },
        take: 3
      }),

      // Bill search: invoiceNumber or Supplier name
      prisma.purchaseBill.findMany({
        where: {
          businessId,
          OR: [
            { invoiceNumber: { contains: q, mode: 'insensitive' } },
            { supplier: { name: { contains: q, mode: 'insensitive' } } }
          ]
        },
        include: { supplier: true },
        take: 5,
        orderBy: { invoiceDate: 'desc' }
      })
    ]);

    res.json({ products, suppliers, bills });
  } catch (error) {
    next(error);
  }
};
