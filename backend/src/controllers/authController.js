const authService = require('../services/authService');

exports.register = async (req, res, next) => {
  try {
    const { user, business } = await authService.register(req.body);
    res.status(201).json({ message: 'User registered successfully', user, business });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }
    const result = await authService.login(email, password);
    res.json(result);
  } catch (error) {
    res.status(401).json({ message: error.message });
  }
};

exports.me = async (req, res, next) => {
  try {
    const user = await authService.me(req.user.id);
    res.json(user);
  } catch (error) {
    res.status(401).json({ message: error.message });
  }
};
