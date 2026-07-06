const mongoose = require('mongoose');

const IrrigationSchema = new mongoose.Schema({
  pumpStatus: { type: String, required: true },
  waterUsage: { type: Number, required: true },
  timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Irrigation', IrrigationSchema);
