const express = require('express');
const router = express.Router();
const precisionController = require('../controllers/precisionController');
const { authMiddleware } = require('../middleware/authMiddleware');

router.post('/crop-recommendation', authMiddleware, precisionController.recommendCrop);
router.get('/weather-forecast', authMiddleware, precisionController.getWeatherForecast);
router.post('/fertilizer-suggestion', authMiddleware, precisionController.getFertilizerSuggestion);
router.post('/yield-prediction', authMiddleware, precisionController.predictYield);
router.post('/water-prediction', authMiddleware, precisionController.predictWaterRequirement);

module.exports = router;
