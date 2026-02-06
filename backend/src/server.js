const dotenv = require('dotenv');
dotenv.config(); // MUST be first

const DEMO_MODE = process.env.DEMO_MODE === "true";
const express = require('express');
const cors = require('cors');
const ordersRouter = require('./routes/orders');
const batchesRouter = require('./routes/batches');
const pricingRouter = require('./routes/pricing');


const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.set("DEMO_MODE", DEMO_MODE);

// Routes
app.use('/api/orders', ordersRouter);
app.use('/api/batches', batchesRouter);
app.use('/api/pricing', pricingRouter);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    error: 'Internal server error',
    message: err.message 
  });
});

app.listen(PORT, () => {
  console.log(`🚀 RupeeRoute Backend running on port ${PORT}`);
  console.log(`📊 API available at http://localhost:${PORT}/api`);
  if (DEMO_MODE) {
    console.log("🟢 DEMO MODE ENABLED (No Blockchain)");
  } else {
    console.log("🔴 LIVE MODE (Blockchain Active)");
  }
});

module.exports = app;
