const db = require('../models/db');

// In-memory current state of the simulated IoT device
let state = {
  moisture: 42,           // %
  temperature: 26,        // °C
  humidity: 65,           // %
  waterLevel: 85,         // % (Tank level)
  pumpStatus: 'OFF',      // ON / OFF
  isAutomaticMode: true,  // Auto control based on moisture threshold
  moistureThreshold: 35,  // Under this moisture, pump turns ON
  moistureThresholdMax: 70, // Over this moisture, pump turns OFF
  deviceStatus: 'active', // active / failure
  waterUsageToday: 120,   // Liters used today
  isSimulating: true      // Toggle simulation ticking
};

let ioInstance = null;
let saveCounter = 0;

// Initialize Socket.io and start the simulation loop
const initSimulator = (io) => {
  ioInstance = io;

  // Run simulation tick every 3 seconds
  setInterval(tick, 3000);
  console.log('IoT Sensor and Pump Simulator initialized.');
};

// Simulation state update tick
const tick = async () => {
  if (!state.isSimulating) return;

  // 1. Simulate environmental changes
  if (state.deviceStatus === 'active') {
    // Temperature fluctuations
    state.temperature += (Math.random() - 0.5) * 0.4;
    state.temperature = parseFloat(Math.min(Math.max(state.temperature, 15), 45).toFixed(1));

    // Humidity fluctuations
    state.humidity += (Math.random() - 0.5) * 1.0;
    state.humidity = parseFloat(Math.min(Math.max(state.humidity, 30), 95).toFixed(1));

    if (state.pumpStatus === 'ON') {
      // Pump is ON: Soil moisture rises, water level in tank drops, water usage grows
      state.moisture += 3.0 + Math.random();
      state.waterLevel -= 1.5 + Math.random() * 0.5;
      state.waterUsageToday += 5; // Add 5 Liters per tick
    } else {
      // Pump is OFF: Soil moisture drops slowly (drying out), tank refills slowly (rain / well)
      state.moisture -= 0.5 + Math.random() * 0.2;
      state.waterLevel += 0.8; // Tank refills slowly
    }

    // Keep numbers within realistic bounds
    state.moisture = parseFloat(Math.min(Math.max(state.moisture, 0), 100).toFixed(1));
    state.waterLevel = parseFloat(Math.min(Math.max(state.waterLevel, 0), 100).toFixed(1));
    state.waterUsageToday = parseFloat(state.waterUsageToday.toFixed(1));

    // 2. Automatic mode logic
    if (state.isAutomaticMode) {
      if (state.moisture < state.moistureThreshold && state.pumpStatus === 'OFF') {
        if (state.waterLevel > 10) {
          state.pumpStatus = 'ON';
          logPumpAction('ON (Auto: Low Moisture)');
          emitAlert('info', 'Automatic irrigation started: Soil moisture dropped below threshold.');
        } else {
          emitAlert('warning', 'Low water level! Automatic pump start blocked to protect hardware.');
        }
      } else if (state.moisture >= state.moistureThresholdMax && state.pumpStatus === 'ON') {
        state.pumpStatus = 'OFF';
        logPumpAction('OFF (Auto: Target Reached)');
        emitAlert('info', 'Automatic irrigation stopped: Target soil moisture reached.');
      }
    }

    // Protection: If pump is ON but tank is empty, shut it OFF to prevent device failure
    if (state.pumpStatus === 'ON' && state.waterLevel <= 5) {
      state.pumpStatus = 'OFF';
      logPumpAction('OFF (Auto: Critical Water Level)');
      emitAlert('danger', 'Critical Water Level! Pump turned OFF to prevent pump burnout.');
    }
  }

  // 3. Emit real-time updates via Socket.io
  if (ioInstance) {
    ioInstance.emit('sensor-update', state);
  }

  // 4. Save to DB history every 10 ticks (approx. 30 seconds) to avoid database bloat
  saveCounter++;
  if (saveCounter >= 10) {
    saveCounter = 0;
    try {
      await db.Sensor.create({
        moisture: state.moisture,
        temperature: state.temperature,
        humidity: state.humidity,
        waterLevel: state.waterLevel
      });
    } catch (err) {
      console.error('Failed to log sensor history to database:', err.message);
    }
  }
};

// Helper to log irrigation pump action in database
const logPumpAction = async (triggerReason) => {
  try {
    await db.Irrigation.create({
      pumpStatus: state.pumpStatus,
      waterUsage: state.pumpStatus === 'ON' ? 0 : 45 // mock total usage logged at shutdown, or generic update
    });
  } catch (err) {
    console.error('Failed to log irrigation action:', err.message);
  }
};

// Helper to send alert events via Socket.io
const emitAlert = (type, message) => {
  if (ioInstance) {
    const alertData = {
      id: 'alert-' + Date.now(),
      type, // 'info', 'warning', 'danger', 'success'
      message,
      timestamp: new Date().toISOString()
    };
    ioInstance.emit('alert-notification', alertData);
  }
};

const getState = () => state;

const updateState = (updates) => {
  const oldPumpStatus = state.pumpStatus;
  
  state = { ...state, ...updates };

  // If pump status changed, log the action
  if (state.pumpStatus !== oldPumpStatus) {
    logPumpAction(`Manual Override: ${state.pumpStatus}`);
    emitAlert('info', `Water Pump manually toggled ${state.pumpStatus}.`);
  }

  if (ioInstance) {
    ioInstance.emit('sensor-update', state);
  }
  return state;
};

module.exports = {
  initSimulator,
  getState,
  updateState,
  emitAlert
};
