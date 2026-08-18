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
