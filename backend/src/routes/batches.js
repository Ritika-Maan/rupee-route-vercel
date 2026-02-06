const express = require('express');
const router = express.Router();

const DEMO_MODE = process.env.DEMO_MODE === "true";

const batchProcessor = require('../services/batchProcessor');

/**
 * Helper: Create fake batch (for demo)
 */
function createDemoBatch() {
  return {
    batchId: Math.floor(Math.random() * 1000),
    status: "active",
    createdAt: Date.now(),
    expiresAt: Date.now() + 15 * 60 * 1000, // 15 min
    totalOrders: Math.floor(Math.random() * 10) + 1,
    totalInr: Math.floor(Math.random() * 50000) + 5000,
    orders: [
      {
        orderId: 1,
        walletAddress: "0xDEMOUSER1234",
        inrAmount: 10000,
        tokensReceived: 0.02,
        status: "pending"
      }
    ]
  };
}

/**
 * GET /api/batches/active
 */
router.get('/active', (req, res) => {
  try {

    // DEMO MODE
    if (DEMO_MODE) {
      return res.json(createDemoBatch());
    }

    // LIVE MODE
    const activeBatch = batchProcessor.getActiveBatch();

    if (!activeBatch) {
      return res.json({ message: 'No active batch' });
    }

    res.json(activeBatch);

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/batches/:batchId
 */
router.get('/:batchId', (req, res) => {
  try {

    const batchId = parseInt(req.params.batchId);

    // DEMO MODE
    if (DEMO_MODE) {
      const batch = createDemoBatch();
      batch.batchId = batchId;

      return res.json(batch);
    }

    // LIVE MODE
    const batch = batchProcessor.getBatch(batchId);

    if (!batch) {
      return res.status(404).json({ error: 'Batch not found' });
    }

    res.json({
      ...batch,
      orders: batch.orders.map(o => ({
        orderId: o.orderId,
        walletAddress: o.walletAddress.substring(0, 10) + '...',
        inrAmount: o.inrAmount,
        tokensReceived: o.tokensReceived,
        status: o.status
      }))
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/batches
 */
router.get('/', (req, res) => {
  try {

    // DEMO MODE
    if (DEMO_MODE) {
      const demoBatches = [];

      for (let i = 1; i <= 5; i++) {
        const batch = createDemoBatch();
        batch.batchId = i;
        batch.status = "completed";
        demoBatches.push(batch);
      }

      return res.json({
        batches: demoBatches,
        total: demoBatches.length
      });
    }

    // LIVE MODE
    const limit = parseInt(req.query.limit) || 20;
    const batches = batchProcessor.getAllBatches(limit);

    res.json({
      batches,
      total: batches.length
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/batches/user/:walletAddress
 */
router.get('/user/:walletAddress', (req, res) => {
  try {

    const { walletAddress } = req.params;

    // DEMO MODE
    if (DEMO_MODE) {
      return res.json([
        {
          batchId: 101,
          orderId: 1,
          walletAddress,
          inrAmount: 12000,
          tokensReceived: 0.025,
          status: "completed"
        },
        {
          batchId: 102,
          orderId: 2,
          walletAddress,
          inrAmount: 8000,
          tokensReceived: 0.016,
          status: "completed"
        }
      ]);
    }

    // LIVE MODE
    const userBatches = batchProcessor.getUserBatchOrders(walletAddress);

    res.json(userBatches);

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/batches/:batchId/execute
 */
router.post('/:batchId/execute', async (req, res) => {
  try {

    const batchId = parseInt(req.params.batchId);

    // DEMO MODE
    if (DEMO_MODE) {
      return res.json({
        success: true,
        message: `Batch ${batchId} executed (Demo Mode)`
      });
    }

    // LIVE MODE
    await batchProcessor.executeBatch(batchId);

    res.json({
      success: true,
      message: `Batch ${batchId} execution initiated`
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
