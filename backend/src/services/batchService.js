const { v4: uuidv4 } = require('uuid');

// In-memory storage (replace with database in production)
const batches = new Map();
let currentBatchId = null;

// Configuration
const BATCH_WINDOW_MINUTES = 30; // 30 minutes
const BATCH_WINDOW_MS = BATCH_WINDOW_MINUTES * 60 * 1000;

class BatchService {
  constructor() {
    // Initialize first batch
    this._createNewBatch();
    
    // Auto-close batches after window expires
    this._startBatchTimer();
  }

  async getCurrentBatch() {
    if (!currentBatchId || !batches.has(currentBatchId)) {
      this._createNewBatch();
    }

    const batch = batches.get(currentBatchId);
    
    // Check if batch window expired
    const now = Date.now();
    const batchAge = now - new Date(batch.createdAt).getTime();
    
    if (batchAge >= BATCH_WINDOW_MS && batch.status === 'OPEN') {
      await this._closeBatch(currentBatchId);
      this._createNewBatch();
      return batches.get(currentBatchId);
    }

    // Calculate time remaining
    const timeRemaining = Math.max(0, BATCH_WINDOW_MS - batchAge);
    
    return {
      ...batch,
      timeRemaining,
      windowDuration: BATCH_WINDOW_MS
    };
  }

  async getBatch(batchId) {
    const batch = batches.get(batchId);
    if (!batch) {
      return null;
    }

    // Calculate time remaining if still open
    if (batch.status === 'OPEN') {
      const now = Date.now();
      const batchAge = now - new Date(batch.createdAt).getTime();
      const timeRemaining = Math.max(0, BATCH_WINDOW_MS - batchAge);
      
      return {
        ...batch,
        timeRemaining,
        windowDuration: BATCH_WINDOW_MS
      };
    }

    return batch;
  }

  async getAllBatches({ status, limit = 50 } = {}) {
    let batchList = Array.from(batches.values());

    if (status) {
      batchList = batchList.filter(batch => batch.status === status);
    }

    return batchList
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, limit);
  }

  async addOrderToBatch(batchId, order) {
    const batch = batches.get(batchId);
    
    if (!batch) {
      throw new Error('Batch not found');
    }

    if (batch.status !== 'OPEN') {
      throw new Error('Batch is not open for new orders');
    }

    batch.orders.push(order.id);
    batch.participantCount++;
    batch.totalInrAmount += order.inrAmount;
    batch.updatedAt = new Date().toISOString();

    // Group by cryptocurrency
    if (!batch.cryptoBreakdown[order.cryptocurrency]) {
      batch.cryptoBreakdown[order.cryptocurrency] = {
        count: 0,
        totalInr: 0
      };
    }

    batch.cryptoBreakdown[order.cryptocurrency].count++;
    batch.cryptoBreakdown[order.cryptocurrency].totalInr += order.inrAmount;

    return batch;
  }

  async removeOrderFromBatch(batchId, orderId) {
    const batch = batches.get(batchId);
    
    if (!batch) {
      throw new Error('Batch not found');
    }

    const orderIndex = batch.orders.indexOf(orderId);
    if (orderIndex > -1) {
      batch.orders.splice(orderIndex, 1);
      batch.participantCount--;
      batch.updatedAt = new Date().toISOString();
    }

    return batch;
  }

  async executeBatch(batchId, executionPrice, totalCryptoAmount) {
    const batch = batches.get(batchId);
    
    if (!batch) {
      throw new Error('Batch not found');
    }

    if (batch.status === 'EXECUTED') {
      throw new Error('Batch already executed');
    }

    // Close batch first if still open
    if (batch.status === 'OPEN') {
      await this._closeBatch(batchId);
    }

    // Execute batch
    batch.status = 'EXECUTED';
    batch.executionPrice = executionPrice;
    batch.totalCryptoAmount = totalCryptoAmount;
    batch.executedAt = new Date().toISOString();
    batch.updatedAt = new Date().toISOString();

    return batch;
  }

  async closeCurrentBatch() {
    if (!currentBatchId) {
      throw new Error('No current batch to close');
    }

    const closedBatch = await this._closeBatch(currentBatchId);
    const newBatch = this._createNewBatch();

    return {
      closedBatch,
      newBatch
    };
  }

  async getBatchStats(batchId) {
    const batch = batches.get(batchId);
    
    if (!batch) {
      throw new Error('Batch not found');
    }

    return {
      id: batch.id,
      status: batch.status,
      participantCount: batch.participantCount,
      totalInrAmount: batch.totalInrAmount,
      averageOrderSize: batch.participantCount > 0 
        ? batch.totalInrAmount / batch.participantCount 
        : 0,
      cryptoBreakdown: batch.cryptoBreakdown,
      createdAt: batch.createdAt,
      closedAt: batch.closedAt,
      executedAt: batch.executedAt,
      duration: batch.closedAt 
        ? new Date(batch.closedAt).getTime() - new Date(batch.createdAt).getTime()
        : null
    };
  }

  _createNewBatch() {
    const batchId = uuidv4();
    const batch = {
      id: batchId,
      status: 'OPEN',
      orders: [],
      participantCount: 0,
      totalInrAmount: 0,
      totalCryptoAmount: 0,
      cryptoBreakdown: {},
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      closedAt: null,
      executedAt: null,
      executionPrice: null
    };

    batches.set(batchId, batch);
    currentBatchId = batchId;

    console.log(`📦 New batch created: ${batchId}`);

    return batch;
  }

  async _closeBatch(batchId) {
    const batch = batches.get(batchId);
    
    if (!batch) {
      throw new Error('Batch not found');
    }

    if (batch.status !== 'OPEN') {
      return batch;
    }

    batch.status = 'CLOSED';
    batch.closedAt = new Date().toISOString();
    batch.updatedAt = new Date().toISOString();

    console.log(`🔒 Batch closed: ${batchId} (${batch.participantCount} orders, ₹${batch.totalInrAmount.toFixed(2)})`);

    return batch;
  }

  _startBatchTimer() {
    setInterval(async () => {
      try {
        const currentBatch = await this.getCurrentBatch();
        
        if (currentBatch.status === 'OPEN') {
          const now = Date.now();
          const batchAge = now - new Date(currentBatch.createdAt).getTime();
          
          if (batchAge >= BATCH_WINDOW_MS) {
            console.log('⏰ Batch window expired, closing batch...');
            await this.closeCurrentBatch();
          }
        }
      } catch (error) {
        console.error('Error in batch timer:', error);
      }
    }, 10000); // Check every 10 seconds
  }

  // Get all batches (for testing/admin)
  getAllBatchesMap() {
    return batches;
  }

  // Clear all batches (for testing)
  clearAllBatches() {
    batches.clear();
    currentBatchId = null;
    this._createNewBatch();
  }
}

module.exports = new BatchService();
