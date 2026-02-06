// Batch processing service

const BATCH_WINDOW_MS = 15 * 60 * 1000; // 15 minutes

class BatchProcessor {
  constructor() {
    this.batches = new Map();
    this.currentBatchId = 1;
    this.activeBatch = null;
    
    // Start first batch
    this.createNewBatch();
  }
  
  /**
   * Create a new batch window
   */
  createNewBatch() {
    const batchId = this.currentBatchId++;
    const now = Date.now();
    
    const batch = {
      batchId,
      symbol: null, // Will be set by first order
      orders: [],
      totalINR: 0,
      createdAt: now,
      expiresAt: now + BATCH_WINDOW_MS,
      status: 'open', // open, processing, executed, failed
      executedAt: null,
      totalTokens: 0,
      participants: 0
    };
    
    this.batches.set(batchId, batch);
    this.activeBatch = batch;
    
    // Schedule batch execution
    setTimeout(() => this.executeBatch(batchId), BATCH_WINDOW_MS);
    
    return batch;
  }
  
  /**
   * Add order to current batch
   */
  addOrder(order) {
    if (!this.activeBatch || this.activeBatch.status !== 'open') {
      this.createNewBatch();
    }
    
    const batch = this.activeBatch;
    
    // Set batch symbol from first order
    if (!batch.symbol) {
      batch.symbol = order.symbol;
    }
    
    // Only allow same symbol in a batch
    if (batch.symbol !== order.symbol) {
      // Create new batch for different symbol
      this.createNewBatch();
      return this.addOrder(order);
    }
    
    batch.orders.push(order);
    batch.totalINR += order.inrAmount;
    batch.participants = new Set(batch.orders.map(o => o.walletAddress)).size;
    
    return {
      batchId: batch.batchId,
      position: batch.orders.length,
      expiresIn: batch.expiresAt - Date.now()
    };
  }
  
  /**
   * Execute a batch (mock execution)
   */
  async executeBatch(batchId) {
    const batch = this.batches.get(batchId);
    
    if (!batch || batch.status !== 'open') {
      return;
    }
    
    batch.status = 'processing';
    
    // Simulate blockchain execution delay
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    try {
      // Mock: Calculate total tokens purchased
      // In production, this would interact with exchange APIs and smart contract
      const mockTokenPrice = this.getMockPrice(batch.symbol);
      batch.totalTokens = (batch.totalINR * 0.97) / mockTokenPrice; // 3% total fees
      
      batch.status = 'executed';
      batch.executedAt = Date.now();
      
      // Distribute to each order
      batch.orders.forEach(order => {
        const share = order.inrAmount / batch.totalINR;
        order.tokensReceived = batch.totalTokens * share;
        order.status = 'completed';
      });
      
      // Create next batch if this was active
      if (this.activeBatch?.batchId === batchId) {
        this.createNewBatch();
      }
      
      console.log(`✅ Batch ${batchId} executed: ${batch.totalTokens} ${batch.symbol} distributed to ${batch.participants} users`);
      
    } catch (error) {
      batch.status = 'failed';
      batch.error = error.message;
      console.error(`❌ Batch ${batchId} failed:`, error);
    }
  }
  
  /**
   * Get current active batch
   */
  getActiveBatch() {
    return this.activeBatch ? {
      ...this.activeBatch,
      timeRemaining: Math.max(0, this.activeBatch.expiresAt - Date.now()),
      orders: this.activeBatch.orders.map(o => ({
        orderId: o.orderId,
        walletAddress: o.walletAddress.substring(0, 10) + '...',
        inrAmount: o.inrAmount
      }))
    } : null;
  }
  
  /**
   * Get batch by ID
   */
  getBatch(batchId) {
    return this.batches.get(batchId);
  }
  
  /**
   * Get all batches
   */
  getAllBatches(limit = 20) {
    return Array.from(this.batches.values())
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, limit)
      .map(batch => ({
        batchId: batch.batchId,
        symbol: batch.symbol,
        totalINR: batch.totalINR,
        participants: batch.participants,
        status: batch.status,
        createdAt: batch.createdAt,
        executedAt: batch.executedAt,
        totalTokens: batch.totalTokens
      }));
  }
  
  /**
   * Get user's orders in batch
   */
  getUserBatchOrders(walletAddress) {
    const userOrders = [];
    
    this.batches.forEach(batch => {
      const orders = batch.orders.filter(o => 
        o.walletAddress.toLowerCase() === walletAddress.toLowerCase()
      );
      
      if (orders.length > 0) {
        userOrders.push({
          batchId: batch.batchId,
          symbol: batch.symbol,
          status: batch.status,
          orders: orders.map(o => ({
            orderId: o.orderId,
            inrAmount: o.inrAmount,
            tokensReceived: o.tokensReceived,
            status: o.status
          }))
        });
      }
    });
    
    return userOrders;
  }
  
  /**
   * Mock price getter
   */
  getMockPrice(symbol) {
    const prices = {
      BTC: 5412500, // 65000 USD * 83.25 INR
      ETH: 291375,
      USDT: 83.25,
      USDC: 83.25
    };
    return prices[symbol] || 83.25;
  }
}

// Singleton instance
const batchProcessor = new BatchProcessor();

module.exports = batchProcessor;
