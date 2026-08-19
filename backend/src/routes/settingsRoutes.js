const express = require('express');
const router = express.Router();
const settingsController = require('../controllers/settingsController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.post('/profile', settingsController.updateProfile);
router.post('/business', settingsController.updateBusiness);
router.delete('/account', settingsController.deleteAccount);

module.exports = router;
