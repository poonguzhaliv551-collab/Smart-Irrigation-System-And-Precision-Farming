const db = require('../models/db');

exports.getReportsSummary = async (req, res) => {
  try {
    const sensorRecords = await db.Sensor.find().sort({ timestamp: -1 }).limit(100);
    const irrigationLogs = await db.Irrigation.find().sort({ timestamp: -1 }).limit(50);

    // Compute averages
    let avgMoisture = 0;
    let avgTemp = 0;
    let avgHumidity = 0;
    
    if (sensorRecords.length > 0) {
      const sumMoisture = sensorRecords.reduce((acc, curr) => acc + curr.moisture, 0);
      const sumTemp = sensorRecords.reduce((acc, curr) => acc + curr.temperature, 0);
      const sumHumidity = sensorRecords.reduce((acc, curr) => acc + curr.humidity, 0);
      avgMoisture = parseFloat((sumMoisture / sensorRecords.length).toFixed(1));
      avgTemp = parseFloat((sumTemp / sensorRecords.length).toFixed(1));
      avgHumidity = parseFloat((sumHumidity / sensorRecords.length).toFixed(1));
    }

    // Compute total water used in irrigation log history
    const totalWaterUsage = irrigationLogs.reduce((acc, curr) => acc + curr.waterUsage, 0);

    res.json({
      summary: {
        avgMoisture,
        avgTemperature: avgTemp,
        avgHumidity,
        totalWaterUsage,
        totalLogsCount: sensorRecords.length,
        irrigationEventsCount: irrigationLogs.length
      },
      sensorHistory: sensorRecords,
      irrigationLogs
    });
  } catch (err) {
    console.error('Error generating report summary:', err);
    res.status(500).json({ message: 'Failed to generate reports' });
  }
};

exports.getFields = async (req, res) => {
  try {
    const fields = await db.Field.find();
    res.json(fields);
  } catch (err) {
    console.error('Error fetching fields:', err);
    res.status(500).json({ message: 'Failed to retrieve fields' });
  }
};

exports.createField = async (req, res) => {
  const { name, crop, area, location } = req.body;
  try {
    if (!name || !crop || !area || !location) {
      return res.status(400).json({ message: 'Please provide all field properties' });
    }
    const newField = await db.Field.create({ name, crop, area, location });
    res.status(201).json(newField);
  } catch (err) {
    console.error('Error creating field:', err);
    res.status(500).json({ message: 'Failed to create field' });
  }
};

exports.deleteField = async (req, res) => {
  try {
    const deleted = await db.Field.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Field not found' });
    }
    res.json({ message: 'Field deleted successfully', field: deleted });
  } catch (err) {
    console.error('Error deleting field:', err);
    res.status(500).json({ message: 'Failed to delete field' });
  }
};
