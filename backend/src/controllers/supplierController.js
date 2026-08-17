const supplierService = require('../services/supplierService');

exports.getAllSuppliers = async (req, res, next) => {
  try {
    const result = await supplierService.getAllSuppliers(req.user.businessId, req.query);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

exports.getSupplierById = async (req, res, next) => {
  try {
    const supplier = await supplierService.getSupplierById(req.user.businessId, req.params.id);
    if (!supplier) return res.status(404).json({ message: 'Supplier not found' });
    res.json(supplier);
  } catch (error) {
    next(error);
  }
};

exports.createSupplier = async (req, res, next) => {
  try {
    const supplier = await supplierService.createSupplier(req.user.businessId, req.body);
    res.status(201).json(supplier);
  } catch (error) {
    next(error);
  }
};

exports.updateSupplier = async (req, res, next) => {
  try {
    await supplierService.updateSupplier(req.user.businessId, req.params.id, req.body);
    res.json({ message: 'Supplier updated successfully' });
  } catch (error) {
    next(error);
  }
};
