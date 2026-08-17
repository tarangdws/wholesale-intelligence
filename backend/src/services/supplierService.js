const prisma = require('../config/prisma');

exports.getAllSuppliers = async (businessId, query) => {
  const { search, page = 1, limit = 20 } = query || {};
  const skip = (page - 1) * limit;

  const where = {
    businessId,
    status: 'ACTIVE',
  };

  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { phone: { contains: search, mode: 'insensitive' } },
      { city: { contains: search, mode: 'insensitive' } }
    ];
  }

  const [suppliers, total] = await Promise.all([
    prisma.supplier.findMany({
      where,
      skip,
      take: Number(limit),
      orderBy: { name: 'asc' }
    }),
    prisma.supplier.count({ where })
  ]);

  return { suppliers, total, page: Number(page), totalPages: Math.ceil(total / limit) };
};

exports.getSupplierById = async (businessId, id) => {
  return prisma.supplier.findFirst({
    where: { id, businessId }
  });
};

exports.createSupplier = async (businessId, data) => {
  return prisma.supplier.create({
    data: {
      ...data,
      businessId
    }
  });
};

exports.updateSupplier = async (businessId, id, data) => {
  return prisma.supplier.updateMany({
    where: { id, businessId },
    data
  });
};
