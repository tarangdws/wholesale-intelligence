const prisma = require('../config/prisma');

// Mock Auth Middleware for MVP Phase
exports.authenticate = async (req, res, next) => {
  try {
    // For now, hardcode the seeded user
    const user = await prisma.user.findUnique({
      where: { email: 'admin@radhetraders.com' },
      include: {
        businesses: true,
        businessUsers: true
      }
    });

    if (!user || user.businessUsers.length === 0) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    req.user = {
      id: user.id,
      email: user.email,
      businessId: user.businessUsers[0].businessId,
      role: user.businessUsers[0].role
    };

    next();
  } catch (error) {
    next(error);
  }
};
