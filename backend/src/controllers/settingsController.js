const prisma = require('../config/prisma');

exports.updateProfile = async (req, res, next) => {
  try {
    const { name, phone } = req.body;
    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: { name, phone }
    });
    res.json(user);
  } catch (error) {
    next(error);
  }
};

exports.updateBusiness = async (req, res, next) => {
  try {
    const { name, address, gstin } = req.body;
    
    const updateData = { name, address, gstin };



    const business = await prisma.business.update({
      where: { id: req.user.businessId },
      data: updateData
    });
    res.json(business);
  } catch (error) {
    next(error);
  }
};

exports.deleteAccount = async (req, res, next) => {
  try {
    const userId = req.user.id;
    
    // Find businesses owned by the user
    const userBusinesses = await prisma.business.findMany({
      where: { ownerId: userId }
    });
    
    await prisma.$transaction(async (tx) => {
      // Delete all businesses owned by user (will cascade delete related data)
      for (const business of userBusinesses) {
        await tx.business.delete({ where: { id: business.id } });
      }
      
      // Delete the user
      await tx.user.delete({ where: { id: userId } });
    });
    
    res.json({ message: 'Account deleted successfully' });
  } catch (error) {
    next(error);
  }
};
