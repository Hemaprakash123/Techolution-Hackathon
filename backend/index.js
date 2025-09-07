// index.js
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const config = require('./config');

const authRoutes = require('./routes/auth');
const projectRoutes = require('./routes/projects');
const analysisRoutes = require('./routes/analysis');
const employeeRoutes = require('./routes/employees');

const app = express();

// Basic request logger (non-destructive)
app.use((req, res, next) => {
  console.log(`[REQ] ${req.method} ${req.originalUrl}`);
  next();
});

app.use(cors());
app.use(express.json());

// Mount routes
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api', analysisRoutes); // note: this mounts analysis under /api
app.use('/api/employees', employeeRoutes);

// Health check (quick)
app.get('/health', (req, res) => res.json({ ok: true, ts: new Date().toISOString() }));

const PORT = config.PORT;

mongoose.connect(config.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(async () => {
  console.log('MongoDB connected');

  // optional: print registered endpoints (install express-list-endpoints first)
  try {
    const listEndpoints = require('express-list-endpoints');
    console.log('Registered HTTP endpoints:');
    console.log(JSON.stringify(listEndpoints(app), null, 2));
  } catch (e) {
    console.log('express-list-endpoints not available (optional). To enable, npm i express-list-endpoints');
  }

  app.listen(PORT, () => console.log(`Server running on ${PORT}`));
}).catch(err => {
  console.error('Mongo connect error', err);
});
