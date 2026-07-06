const simulator = require('../utils/simulator');

exports.getSensorData = (req, res) => {
  res.json(simulator.getState());
};

exports.turnPumpOn = (req, res) => {
  const state = simulator.getState();
  if (state.deviceStatus === 'failure') {
    return res.status(400).json({ message: 'Cannot control pump: Device is in failure state.' });
  }
  if (state.waterLevel <= 5) {
    return res.status(400).json({ message: 'Cannot turn pump on: Critical water tank level.' });
  }

  const updated = simulator.updateState({ pumpStatus: 'ON' });
  res.json({ message: 'Pump turned ON successfully', state: updated });
};

exports.turnPumpOff = (req, res) => {
  const updated = simulator.updateState({ pumpStatus: 'OFF' });
  res.json({ message: 'Pump turned OFF successfully', state: updated });
};

exports.updateSettings = (req, res) => {
  const { isAutomaticMode, moistureThreshold, moistureThresholdMax } = req.body;
  const updates = {};
  
  if (typeof isAutomaticMode === 'boolean') updates.isAutomaticMode = isAutomaticMode;
  if (typeof moistureThreshold === 'number') updates.moistureThreshold = moistureThreshold;
  if (typeof moistureThresholdMax === 'number') updates.moistureThresholdMax = moistureThresholdMax;

  const updated = simulator.updateState(updates);
  res.json({ message: 'Settings updated successfully', state: updated });
};

exports.simulateEvent = (req, res) => {
  const { eventType } = req.body;
  let updates = {};
  let msg = '';

  switch (eventType) {
    case 'low_moisture':
      updates.moisture = 15;
      msg = 'Simulated critical low soil moisture (15%)';
      simulator.emitAlert('danger', 'ALERT: Critical soil moisture detected! Watering recommended.');
      break;
    case 'low_water':
      updates.waterLevel = 8;
      msg = 'Simulated critical low water tank level (8%)';
      simulator.emitAlert('warning', 'ALERT: Water tank level is low (8%). Refill required.');
      break;
    case 'device_failure':
      updates.deviceStatus = 'failure';
      updates.pumpStatus = 'OFF';
      msg = 'Simulated Device Failure State';
      simulator.emitAlert('danger', 'ALERT: Sensor connection lost! Device failure status triggered.');
      break;
    case 'reset':
      updates.deviceStatus = 'active';
      updates.moisture = 45;
      updates.waterLevel = 85;
      updates.pumpStatus = 'OFF';
      msg = 'Simulated sensors reset to normal';
      simulator.emitAlert('success', 'Device systems recovered. Sensors running normally.');
      break;
    default:
      return res.status(400).json({ message: 'Invalid simulation event type' });
  }

  const updated = simulator.updateState(updates);
  res.json({ message: msg, state: updated });
};
