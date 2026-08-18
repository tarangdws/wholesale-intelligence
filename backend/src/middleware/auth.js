const prisma = require('../config/prisma');
const jwt = require('jsonwebtoken');

// JWT Auth Middleware
exports.authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Unauthorized: Missing or invalid token' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');

    req.user = {
      id: decoded.userId,
      businessId: decoded.businessId,
      role: decoded.role
    };

    next();
  } catch (error) {
    next(error);
  }
};
