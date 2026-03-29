const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*", // Enable CORS for development
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());

// Mock Data for Punjab Routes
const routes = [
  { id: 1, name: "Amritsar - Ludhiana", origin: "Amritsar", destination: "Ludhiana" },
  { id: 2, name: "Chandigarh - Bathinda", origin: "Chandigarh", destination: "Bathinda" },
  { id: 3, name: "Amritsar - Ferozepur", origin: "Amritsar", destination: "Ferozepur" },
  { id: 4, name: "Patiala - Mansa", origin: "Patiala", destination: "Mansa" },
  { id: 5, name: "Hoshiarpur - Kapurthala", origin: "Hoshiarpur", destination: "Kapurthala" }
];

// Active Buses State (In-memory for demo)
const activeBuses = {};

// Express Routes
app.get('/api/routes', (req, res) => {
  res.json(routes);
});

// Driver Login (Simple Mock)
app.post('/api/driver/login', (req, res) => {
  const { phone, password } = req.body;
  if (phone === "9999999999" && password === "driver") {
    res.json({ success: true, token: "mock-jwt-token", driverId: "D101" });
  } else {
    res.status(401).json({ success: false, message: "Invalid credentials" });
  }
});

// Socket.io for Real-time tracking
io.on('connection', (socket) => {
  console.log('New client connected:', socket.id);

  // Driver starts a route
  socket.on('start_route', (data) => {
    const { busId, routeId, driverId } = data;
    activeBuses[busId] = { busId, routeId, driverId, location: null, lastUpdate: new Date() };
    socket.join(`bus_${busId}`);
    console.log(`Driver ${driverId} started route ${routeId} for bus ${busId}`);
  });

  // Driver updates location
  socket.on('update_location', (data) => {
    const { busId, location } = data;
    if (activeBuses[busId]) {
      activeBuses[busId].location = location;
      activeBuses[busId].lastUpdate = new Date();
      // Broadcast to all tracking users of this bus
      io.to(`bus_${busId}`).emit('location_update', { busId, location });
    }
  });

  // User tracks a bus
  socket.on('track_bus', (busId) => {
    socket.join(`bus_${busId}`);
    // Send immediate last known location if exists
    if (activeBuses[busId]) {
      socket.emit('location_update', activeBuses[busId]);
    }
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected');
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
