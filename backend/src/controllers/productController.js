const productService = require('../services/productService');

exports.getAllProducts = async (req, res, next) => {
  try {
    const result = await productService.getAllProducts(req.user.businessId, req.query);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

exports.getProductById = async (req, res, next) => {
  try {
    const product = await productService.getProductById(req.user.businessId, req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (error) {
    next(error);
  }
};

exports.getProductHistory = async (req, res, next) => {
  try {
    const history = await productService.getProductHistory(req.user.businessId, req.params.id);
    res.json(history);
  } catch (error) {
    next(error);
  }
};

exports.createProduct = async (req, res, next) => {
  try {
    const product = await productService.createProduct(req.user.businessId, req.body);
    res.status(201).json(product);
  } catch (error) {
    next(error);
  }
};

exports.updateProduct = async (req, res, next) => {
  try {
    await productService.updateProduct(req.user.businessId, req.params.id, req.body);
    res.json({ message: 'Product updated successfully' });
  } catch (error) {
    next(error);
  }
};

exports.deleteProduct = async (req, res, next) => {
  try {
    await productService.deleteProduct(req.user.businessId, req.params.id);
    res.json({ message: 'Product archived successfully' });
  } catch (error) {
    next(error);
  }
};
