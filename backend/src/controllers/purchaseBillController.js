const purchaseBillService = require('../services/purchaseBillService');
const scanImportService = require('../services/scanImportService');

exports.scanBills = async (req, res, next) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: 'No files uploaded' });
    }
    const result = await scanImportService.processScan(req.user.businessId, req.files, req.user.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

exports.confirmScan = async (req, res, next) => {
  try {
    const { documents } = req.body;
    const result = await scanImportService.confirmScan(req.user.businessId, req.params.id, documents, req.user.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

exports.getAllBills = async (req, res, next) => {
  try {
    const result = await purchaseBillService.getAllBills(req.user.businessId, req.query);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

exports.getBillById = async (req, res, next) => {
  try {
    const bill = await purchaseBillService.getBillById(req.user.businessId, req.params.id);
    if (!bill) return res.status(404).json({ message: 'Bill not found' });
    res.json(bill);
  } catch (error) {
    next(error);
  }
};

exports.createBill = async (req, res, next) => {
  try {
    const bill = await purchaseBillService.createBill(req.user.businessId, req.body, req.user.id);
    res.status(201).json(bill);
  } catch (error) {
    next(error);
  }
};

exports.confirmBill = async (req, res, next) => {
  try {
    await purchaseBillService.confirmBill(req.user.businessId, req.params.id);
    res.json({ message: 'Bill confirmed successfully' });
  } catch (error) {
    next(error);
  }
};

exports.cancelBill = async (req, res, next) => {
  try {
    await purchaseBillService.cancelBill(req.user.businessId, req.params.id);
    res.json({ message: 'Bill cancelled successfully' });
  } catch (error) {
    next(error);
  }
};
