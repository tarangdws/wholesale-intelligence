const prisma = require('../config/prisma');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret';

exports.register = async (data) => {
  const { name, email, phone, password, businessName, address, gstin } = data;

  const normalizedEmail = email.toLowerCase();
  // Check if user already exists
  const existingUser = await prisma.user.findFirst({
    where: { OR: [{ email: normalizedEmail }, { phone }] }
  });

  if (existingUser) {
    throw new Error('User with this email or phone already exists');
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  // Use a transaction to create user, business, and business user
  return prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        name,
        email: normalizedEmail,
        phone,
        password_hash: hashedPassword
      }
    });

    const business = await tx.business.create({
      data: {
        name: businessName,
        address: address || null,
        gstin: gstin || null,
        ownerId: user.id
      }
    });

    await tx.businessUser.create({
      data: {
        businessId: business.id,
        userId: user.id,
        role: 'OWNER'
      }
    });

    return { user, business };
  });
};

exports.login = async (email, password) => {
  const normalizedEmail = email.toLowerCase();
  const user = await prisma.user.findUnique({
    where: { email: normalizedEmail },
    include: {
      businessUsers: {
        include: { business: true }
      }
    }
  });

  if (!user) {
    throw new Error('Invalid email or password');
  }

  const isValidPassword = await bcrypt.compare(password, user.password_hash);
  if (!isValidPassword) {
    throw new Error('Invalid email or password');
  }

  if (!user.businessUsers || user.businessUsers.length === 0) {
    throw new Error('User has no assigned business');
  }

  const payload = {
    userId: user.id,
    businessId: user.businessUsers[0].businessId,
    role: user.businessUsers[0].role
  };

  const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: payload.role,
      businessId: payload.businessId,
      business: user.businessUsers[0]?.business || null
    }
  };
};

exports.me = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      businessUsers: {
        include: { business: true }
      }
    }
  });

  if (!user) throw new Error('User not found');

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    business: user.businessUsers[0]?.business || null
  };
};
