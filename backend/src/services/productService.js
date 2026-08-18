const prisma = require('../config/prisma');

exports.getAllProducts = async (businessId, query) => {
  const { search, page = 1, limit = 20, sortBy = 'latest_added' } = query || {};
  const skip = (page - 1) * limit;

  const where = {
    businessId,
    status: 'ACTIVE',
  };

  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { sku: { contains: search, mode: 'insensitive' } },
      { barcode: { contains: search, mode: 'insensitive' } }
    ];
  }

  let orderBy = { createdAt: 'desc' }; // default: latest added
  if (sortBy === 'alpha_asc') orderBy = { name: 'asc' };
  else if (sortBy === 'alpha_desc') orderBy = { name: 'desc' };
  else if (sortBy === 'latest_searched') orderBy = { lastSearchedAt: { sort: 'desc', nulls: 'last' } };
  else if (sortBy === 'most_searched') orderBy = { searchCount: 'desc' };

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: { category: true },
      skip,
      take: Number(limit),
      orderBy
    }),
    prisma.product.count({ where })
  ]);

  return { products, total, page: Number(page), totalPages: Math.ceil(total / limit) };
};

exports.getProductById = async (businessId, id) => {
  // Update search tracking when product is viewed
  await prisma.product.updateMany({
    where: { id, businessId },
    data: { 
      searchCount: { increment: 1 },
      lastSearchedAt: new Date()
    }
  });

  return prisma.product.findFirst({
    where: { id, businessId },
    include: { category: true }
  });
};

exports.getProductHistory = async (businessId, id) => {
  // Find all purchase bill items for this product
  // Only include CONFIRMED bills for accurate pricing
  const history = await prisma.purchaseBillItem.findMany({
    where: {
      productId: id,
      purchaseBill: {
        businessId,
        status: 'CONFIRMED'
      }
    },
    include: {
      purchaseBill: {
        include: { supplier: true }
      }
    },
    orderBy: {
      purchaseBill: { invoiceDate: 'desc' }
    }
  });

  return history;
};

exports.createProduct = async (businessId, data) => {
  return prisma.product.create({
    data: {
      ...data,
      businessId
    }
  });
};

exports.updateProduct = async (businessId, id, data) => {
  return prisma.product.updateMany({
    where: { id, businessId },
    data
  });
};

exports.deleteProduct = async (businessId, id) => {
  return prisma.product.updateMany({
    where: { id, businessId },
    data: { status: 'ARCHIVED' }
  });
};
