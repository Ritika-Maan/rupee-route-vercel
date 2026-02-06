const { v4: uuidv4 } = require('uuid');
const batchService = require('./batchService');
const feeService = require('./feeService');

// In-memory storage (replace with database in production)
const orders = new Map();

class OrderService {
  async createOrder({ userId, walletAddress, inrAmount, cryptocurrency }) {
    // Validate inputs
    if (!walletAddress || !inrAmount || !cryptocurrency) {
      throw new Error('Missing required fields');
    }

    if (inrAmount <= 0) {
      throw new Error('INR amount must be greater than 0');
    }

    // Get current batch
    const currentBatch = await batchService.getCurrentBatch();

    // Calculate fees
    const fees = await feeService.calculateFees(inrAmount, cryptocurrency, 'batch');

    // Create order
    const order = {
      id: uuidv4(),
      userId: userId || 'anonymous',
      walletAddress,
      inrAmount: parseFloat(inrAmount),
      cryptocurrency: cryptocurrency.toUpperCase(),
      batchId: currentBatch.id,
      status: 'PENDING',
      fees: fees,
      estimatedCryptoAmount: fees.estimatedCryptoAmount,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // Store order
    orders.set(order.id, order);

    // Add to batch
    await batchService.addOrderToBatch(currentBatch.id, order);

    return order;
  }

  async getOrder(orderId) {
    const order = orders.get(orderId);
    if (!order) {
      return null;
    }

    // Get batch info
    const batch = await batchService.getBatch(order.batchId);
    
    return {
      ...order,
      batch: batch ? {
        id: batch.id,
        status: batch.status,
        participantCount: batch.participantCount,
        totalInrAmount: batch.totalInrAmount
      } : null
    };
  }

  async getUserOrders(walletAddress) {
    const userOrders = Array.from(orders.values())
      .filter(order => order.walletAddress.toLowerCase() === walletAddress.toLowerCase())
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return userOrders;
  }

  async getAllOrders({ status, batchId } = {}) {
    let filteredOrders = Array.from(orders.values());

    if (status) {
      filteredOrders = filteredOrders.filter(order => order.status === status);
    }

    if (batchId) {
      filteredOrders = filteredOrders.filter(order => order.batchId === batchId);
    }

    return filteredOrders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  async cancelOrder(orderId) {
    const order = orders.get(orderId);
    
    if (!order) {
      throw new Error('Order not found');
    }

    if (order.status !== 'PENDING') {
      throw new Error('Only pending orders can be cancelled');
    }

    // Check if batch is still open
    const batch = await batchService.getBatch(order.batchId);
    if (batch.status !== 'OPEN') {
      throw new Error('Cannot cancel order - batch already closed');
    }

    // Update order status
    order.status = 'CANCELLED';
    order.updatedAt = new Date().toISOString();

    // Remove from batch
    await batchService.removeOrderFromBatch(order.batchId, orderId);

    return order;
  }

  async updateOrderStatus(orderId, status, updates = {}) {
    const order = orders.get(orderId);
    
    if (!order) {
      throw new Error('Order not found');
    }

    order.status = status;
    order.updatedAt = new Date().toISOString();
    
    Object.assign(order, updates);

    return order;
  }

  async getOrdersByBatch(batchId) {
    return Array.from(orders.values())
      .filter(order => order.batchId === batchId)
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  }

  // Get statistics
  getStats() {
    const allOrders = Array.from(orders.values());
    
    return {
      total: allOrders.length,
      pending: allOrders.filter(o => o.status === 'PENDING').length,
      executed: allOrders.filter(o => o.status === 'EXECUTED').length,
      cancelled: allOrders.filter(o => o.status === 'CANCELLED').length,
      totalVolume: allOrders.reduce((sum, o) => sum + o.inrAmount, 0)
    };
  }
}

module.exports = new OrderService();
