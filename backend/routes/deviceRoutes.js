const express = require('express');
const router = express.Router();
const deviceController = require('../controllers/deviceController');
const { authMiddleware } = require('../middleware/authMiddleware');

router.get('/sensors', authMiddleware, deviceController.getSensorData);
router.post('/pump/on', authMiddleware, deviceController.turnPumpOn);
router.post('/pump/off', authMiddleware, deviceController.turnPumpOff);
router.post('/settings', authMiddleware, deviceController.updateSettings);
router.post('/simulate-event', authMiddleware, deviceController.simulateEvent);

module.exports = router;
