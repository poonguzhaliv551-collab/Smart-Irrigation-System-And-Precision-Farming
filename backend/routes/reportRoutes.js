const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const { authMiddleware, adminMiddleware } = require('../middleware/authMiddleware');

router.get('/summary', authMiddleware, reportController.getReportsSummary);

// Field Management
router.get('/fields', authMiddleware, reportController.getFields);
router.post('/fields', authMiddleware, reportController.createField);
router.delete('/fields/:id', authMiddleware, reportController.deleteField);

module.exports = router;
