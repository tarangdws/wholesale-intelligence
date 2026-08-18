const prisma = require('../config/prisma');

exports.getOverview = async (req, res, next) => {
  try {
    const businessId = req.user.businessId;

    // Get total spend
    const bills = await prisma.purchaseBill.findMany({
      where: { businessId, status: 'CONFIRMED' },
      select: { totalAmount: true }
    });

    const totalSpend = bills.reduce((sum, b) => sum + b.totalAmount, 0);

    // Get top suppliers
    const supplierSpend = await prisma.purchaseBill.groupBy({
      by: ['supplierId'],
      where: { businessId, status: 'CONFIRMED' },
      _sum: { totalAmount: true },
      orderBy: { _sum: { totalAmount: 'desc' } },
      take: 5
    });

    const supplierIds = supplierSpend.map(s => s.supplierId);
    const suppliers = await prisma.supplier.findMany({ where: { id: { in: supplierIds } } });
    
    const topSuppliers = supplierSpend.map(s => ({
      name: suppliers.find(sup => sup.id === s.supplierId)?.name || 'Unknown',
      spend: s._sum.totalAmount
    }));

    res.json({
      totalSpend,
      topSuppliers,
      // More reports can be added here
    });

  } catch (error) {
    next(error);
  }
};
