require('dotenv').config();
const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const db = require('./models/db');
const { initSimulator } = require('./utils/simulator');

// Route Imports
const authRoutes = require('./routes/authRoutes');
const deviceRoutes = require('./routes/deviceRoutes');
const reportRoutes = require('./routes/reportRoutes');
const precisionRoutes = require('./routes/precisionRoutes');

const app = express();
const server = http.createServer(app);

// Enable CORS for frontend development
const corsOptions = {
  origin: '*', // Allow all origins for testing/development
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
};
app.use(cors(corsOptions));
app.use(express.json());

// API Base Routes
app.use('/api/auth', authRoutes);
app.use('/api/device', deviceRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/precision', precisionRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    database: db.getConnectionState(),
    isMockDatabase: db.isMock,
    timestamp: new Date().toISOString()
  });
});

// Setup Socket.io
const io = socketIo(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

io.on('connection', (socket) => {
  console.log(`Socket client connected: ${socket.id}`);
  
  // Send immediate state upon connection
  const simulator = require('./utils/simulator');
  socket.emit('sensor-update', simulator.getState());

  socket.on('disconnect', () => {
    console.log(`Socket client disconnected: ${socket.id}`);
  });
});

// Initialize background IoT device simulator
initSimulator(io);

// Connect Database and Start Server
const PORT = process.env.PORT || 5000;
db.connectDb().then(() => {
  server.listen(PORT, () => {
    console.log(`==================================================`);
    console.log(`Smart Irrigation server is running on port ${PORT}`);
    console.log(`Database state: ${db.getConnectionState()}`);
    console.log(`WebSockets enabled and listening for events.`);
    console.log(`==================================================`);
  });
});
