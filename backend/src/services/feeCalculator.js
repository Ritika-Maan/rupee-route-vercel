// Fee calculation service for crypto purchases

const FEE_RATES = {
  INSTANT: {
    trading: 0.005,      // 0.5% trading fee
    spread: 0.015,       // 1.5% spread
    onRamp: 0.02,        // 2% on-ramp fee
    gas: 50              // Fixed gas in INR
  },
  BATCH: {
    trading: 0.002,      // 0.2% trading fee (bulk discount)
    spread: 0.005,       // 0.5% spread (better price)
    onRamp: 0.015,       // 1.5% on-ramp fee
    gasPerUser: 10       // Shared gas cost per user
  }
};

class FeeCalculator {
  
  /**
   * Calculate all fees for instant buy
   */
  static calculateInstantFees(inrAmount) {
    const fees = FEE_RATES.INSTANT;
    
    const tradingFee = inrAmount * fees.trading;
    const spreadCost = inrAmount * fees.spread;
    const onRampFee = inrAmount * fees.onRamp;
    const gasFee = fees.gas;
    
    const totalFees = tradingFee + spreadCost + onRampFee + gasFee;
    const effectiveAmount = inrAmount - totalFees;
    
    return {
      inrAmount,
      tradingFee: parseFloat(tradingFee.toFixed(2)),
      spreadCost: parseFloat(spreadCost.toFixed(2)),
      onRampFee: parseFloat(onRampFee.toFixed(2)),
      gasFee: parseFloat(gasFee.toFixed(2)),
      totalFees: parseFloat(totalFees.toFixed(2)),
      effectiveAmount: parseFloat(effectiveAmount.toFixed(2)),
      feePercentage: parseFloat(((totalFees / inrAmount) * 100).toFixed(2))
    };
  }
  
  /**
   * Calculate all fees for batch buy
   */
  static calculateBatchFees(inrAmount, batchSize = 10) {
    const fees = FEE_RATES.BATCH;
    
    const tradingFee = inrAmount * fees.trading;
    const spreadCost = inrAmount * fees.spread;
    const onRampFee = inrAmount * fees.onRamp;
    const gasFee = fees.gasPerUser; // Shared across batch
    
    const totalFees = tradingFee + spreadCost + onRampFee + gasFee;
    const effectiveAmount = inrAmount - totalFees;
    
    return {
      inrAmount,
      tradingFee: parseFloat(tradingFee.toFixed(2)),
      spreadCost: parseFloat(spreadCost.toFixed(2)),
      onRampFee: parseFloat(onRampFee.toFixed(2)),
      gasFee: parseFloat(gasFee.toFixed(2)),
      totalFees: parseFloat(totalFees.toFixed(2)),
      effectiveAmount: parseFloat(effectiveAmount.toFixed(2)),
      feePercentage: parseFloat(((totalFees / inrAmount) * 100).toFixed(2)),
      batchSize
    };
  }
  
  /**
   * Compare instant vs batch fees
   */
  static compareFees(inrAmount, batchSize = 10) {
    const instantFees = this.calculateInstantFees(inrAmount);
    const batchFees = this.calculateBatchFees(inrAmount, batchSize);
    
    const savings = instantFees.totalFees - batchFees.totalFees;
    const savingsPercentage = ((savings / instantFees.totalFees) * 100);
    
    return {
      instant: instantFees,
      batch: batchFees,
      savings: parseFloat(savings.toFixed(2)),
      savingsPercentage: parseFloat(savingsPercentage.toFixed(2)),
      recommendation: savings > 0 ? 'batch' : 'instant'
    };
  }
  
  /**
   * Calculate token amount received
   */
  static calculateTokenAmount(effectiveInr, tokenPriceInr) {
    return parseFloat((effectiveInr / tokenPriceInr).toFixed(8));
  }
}

module.exports = FeeCalculator;
