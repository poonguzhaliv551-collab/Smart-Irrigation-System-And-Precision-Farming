const mongoose = require('mongoose');
const mockDb = require('../dbFallback');

let connectionState = 'connecting';
let activeDb = mockDb;

const connectDb = async () => {
  const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/smart-irrigation';
  try {
    console.log(`Connecting to MongoDB at ${mongoUri}...`);
    // Set a short selection timeout (2 seconds) to avoid freezing if mongo is not running
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 2000
    });
    console.log('MongoDB connected successfully!');
    connectionState = 'connected';
    activeDb = {
      isMock: false,
      User: require('./User'),
      Field: require('./Field'),
      Sensor: require('./Sensor'),
      Irrigation: require('./Irrigation')
    };
  } catch (err) {
    console.warn('MongoDB connection failed. Falling back to persistent local JSON database.');
    connectionState = 'fallback';
    activeDb = mockDb;
  }
};

module.exports = {
  connectDb,
  getConnectionState: () => connectionState,
  get User() { return activeDb.User; },
  get Field() { return activeDb.Field; },
  get Sensor() { return activeDb.Sensor; },
  get Irrigation() { return activeDb.Irrigation; },
  get isMock() { return activeDb.isMock; }
};
