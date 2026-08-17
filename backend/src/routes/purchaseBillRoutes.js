const express = require('express');
const router = express.Router();
const purchaseBillController = require('../controllers/purchaseBillController');
const { authenticate } = require('../middleware/auth');
const multer = require('multer');

const upload = multer({ storage: multer.memoryStorage() });

router.use(authenticate);

router.post('/scan', upload.array('files'), purchaseBillController.scanBills);
router.post('/scan/:id/confirm', purchaseBillController.confirmScan);

router.get('/', purchaseBillController.getAllBills);
router.post('/', purchaseBillController.createBill);
router.get('/:id', purchaseBillController.getBillById);
router.post('/:id/confirm', purchaseBillController.confirmBill);
router.post('/:id/cancel', purchaseBillController.cancelBill);

module.exports = router;
