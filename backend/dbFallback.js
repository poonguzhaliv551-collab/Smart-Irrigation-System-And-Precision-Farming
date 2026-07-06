const fs = require('fs');
const path = require('path');

const FILE_PATH = path.join(__dirname, 'mock_db.json');

let db = {
  users: [],
  fields: [],
  sensors: [],
  irrigation: []
};

// Seed initial data if empty
const seedInitialData = () => {
  if (db.fields.length === 0) {
    db.fields = [
      { id: 'field-1', name: 'North Wheat Field', crop: 'Wheat', area: '10 acres', location: 'Zone A' },
      { id: 'field-2', name: 'South Corn Field', crop: 'Corn', area: '15 acres', location: 'Zone B' }
    ];
  }
  if (db.sensors.length === 0) {
    // Generate some history
    const now = Date.now();
    for (let i = 24; i >= 0; i--) {
      db.sensors.push({
        id: `sensor-init-${i}`,
        moisture: Math.floor(40 + Math.sin(i / 3) * 15),
        temperature: Math.floor(22 + Math.cos(i / 4) * 5),
        humidity: Math.floor(60 + Math.sin(i / 5) * 10),
        waterLevel: Math.floor(80 - (i % 5)),
        timestamp: new Date(now - i * 3600000).toISOString()
      });
    }
  }
  if (db.irrigation.length === 0) {
    const now = Date.now();
    db.irrigation = [
      { id: 'irr-1', pumpStatus: 'OFF', waterUsage: 250, timestamp: new Date(now - 86400000).toISOString() },
      { id: 'irr-2', pumpStatus: 'OFF', waterUsage: 320, timestamp: new Date(now - 43200000).toISOString() }
    ];
  }
};

const loadData = () => {
  try {
    if (fs.existsSync(FILE_PATH)) {
      const raw = fs.readFileSync(FILE_PATH, 'utf8');
      db = JSON.parse(raw);
    } else {
      seedInitialData();
      saveData();
    }
  } catch (err) {
    console.error('Failed to load mock DB, using in-memory instead:', err);
    seedInitialData();
  }
};

const saveData = () => {
  try {
    fs.writeFileSync(FILE_PATH, JSON.stringify(db, null, 2), 'utf8');
  } catch (err) {
    console.error('Failed to write mock DB:', err);
  }
};

// Load initial data immediately
loadData();

// Mock models matching mongoose basic APIs
const mockDb = {
  isMock: true,
  
  User: {
    find: async (query = {}) => {
      return db.users;
    },
    findOne: async (query) => {
      return db.users.find(u => {
        for (let key in query) {
          if (u[key] !== query[key]) return false;
        }
        return true;
      }) || null;
    },
    findById: async (id) => {
      return db.users.find(u => u.id === id) || null;
    },
    create: async (data) => {
      const newUser = { id: 'user-' + Math.random().toString(36).substr(2, 9), ...data };
      db.users.push(newUser);
      saveData();
      return newUser;
    }
  },

  Field: {
    find: async () => {
      return db.fields;
    },
    create: async (data) => {
      const newField = { id: 'field-' + Math.random().toString(36).substr(2, 9), ...data };
      db.fields.push(newField);
      saveData();
      return newField;
    },
    findByIdAndDelete: async (id) => {
      const idx = db.fields.findIndex(f => f.id === id || f._id === id);
      if (idx !== -1) {
        const deleted = db.fields.splice(idx, 1)[0];
        saveData();
        return deleted;
      }
      return null;
    }
  },

  Sensor: {
    find: () => {
      // Return a query chain support
      const chain = {
        data: [...db.sensors],
        sort: function(sortObj) {
          this.data.sort((a, b) => {
            const timeA = new Date(a.timestamp).getTime();
            const timeB = new Date(b.timestamp).getTime();
            return timeB - timeA; // Descending by default for history
          });
          return this;
        },
        limit: function(n) {
          this.data = this.data.slice(0, n);
          return this;
        },
        exec: async function() {
          return this.data;
        },
        then: function(resolve) {
          return this.exec().then(resolve);
        }
      };
      return chain;
    },
    create: async (data) => {
      const newSensor = { id: 'sensor-' + Math.random().toString(36).substr(2, 9), timestamp: new Date().toISOString(), ...data };
      db.sensors.push(newSensor);
      // Cap sensors at 500 records to keep JSON size reasonable
      if (db.sensors.length > 500) {
        db.sensors.shift();
      }
      saveData();
      return newSensor;
    }
  },

  Irrigation: {
    find: () => {
      const chain = {
        data: [...db.irrigation],
        sort: function(sortObj) {
          this.data.sort((a, b) => {
            const timeA = new Date(a.timestamp).getTime();
            const timeB = new Date(b.timestamp).getTime();
            return timeB - timeA;
          });
          return this;
        },
        limit: function(n) {
          this.data = this.data.slice(0, n);
          return this;
        },
        exec: async function() {
          return this.data;
        },
        then: function(resolve) {
          return this.exec().then(resolve);
        }
      };
      return chain;
    },
    create: async (data) => {
      const newIrr = { id: 'irr-' + Math.random().toString(36).substr(2, 9), timestamp: new Date().toISOString(), ...data };
      db.irrigation.push(newIrr);
      if (db.irrigation.length > 500) {
        db.irrigation.shift();
      }
      saveData();
      return newIrr;
    }
  }
};

module.exports = mockDb;
