const cryptoService = require('./cryptoService');

// Fee structure (percentages)
const FEE_STRUCTURE = {
  TRADING_FEE: 0.005,        // 0.5%
  SPREAD: 0.003,              // 0.3%
  ONRAMP_FEE: 0.02,           // 2%
  GAS_FEE_BASE: 50,           // Base INR for gas
  BATCH_DISCOUNT: 0.6         // 60% discount on gas for batch
};

class FeeService {
  async calculateFees(inrAmount, cryptocurrency, orderType = 'instant') {
    // Get current crypto price
    const priceData = await cryptoService.getPrice(cryptocurrency);
    const cryptoPrice = priceData.inr;

    // Calculate individual fees
    const tradingFee = inrAmount * FEE_STRUCTURE.TRADING_FEE;
    const spreadCost = inrAmount * FEE_STRUCTURE.SPREAD;
    const onRampFee = inrAmount * FEE_STRUCTURE.ONRAMP_FEE;
    
    // Gas fee - reduced for batch orders
    const gasFee = orderType === 'batch' 
      ? FEE_STRUCTURE.GAS_FEE_BASE * (1 - FEE_STRUCTURE.BATCH_DISCOUNT)
      : FEE_STRUCTURE.GAS_FEE_BASE;

    // Total fees
    const totalFees = tradingFee + spreadCost + onRampFee + gasFee;
    
    // Net amount for crypto purchase
    const netAmount = inrAmount - totalFees;
    
    // Estimated crypto amount
    const estimatedCryptoAmount = netAmount / cryptoPrice;

    return {
      inrAmount,
      cryptocurrency,
      orderType,
      fees: {
        tradingFee: parseFloat(tradingFee.toFixed(2)),
        spreadCost: parseFloat(spreadCost.toFixed(2)),
        onRampFee: parseFloat(onRampFee.toFixed(2)),
        gasFee: parseFloat(gasFee.toFixed(2)),
        total: parseFloat(totalFees.toFixed(2))
      },
      feePercentage: parseFloat(((totalFees / inrAmount) * 100).toFixed(2)),
      netAmount: parseFloat(netAmount.toFixed(2)),
      estimatedCryptoAmount: parseFloat(estimatedCryptoAmount.toFixed(8)),
      cryptoPrice: parseFloat(cryptoPrice.toFixed(2))
    };
  }

  async compareFees(inrAmount, cryptocurrency, batchSize = 1) {
    // Calculate instant buy fees
    const instantFees = await this.calculateFees(inrAmount, cryptocurrency, 'instant');
    
    // Calculate batch buy fees
    const batchFees = await this.calculateFees(inrAmount, cryptocurrency, 'batch');

    // Calculate savings
    const absoluteSavings = instantFees.fees.total - batchFees.fees.total;
    const percentageSavings = (absoluteSavings / instantFees.fees.total) * 100;

    // Estimate batch savings multiplier based on batch size
    const batchSizeMultiplier = Math.min(batchSize / 10, 1); // Max benefit at 10+ orders
    const estimatedBatchSavings = absoluteSavings * (1 + batchSizeMultiplier * 0.5);

    return {
      inrAmount,
      cryptocurrency,
      instant: instantFees,
      batch: batchFees,
      savings: {
        absolute: parseFloat(absoluteSavings.toFixed(2)),
        percentage: parseFloat(percentageSavings.toFixed(2)),
        estimatedWithBatch: parseFloat(estimatedBatchSavings.toFixed(2))
      },
      recommendation: absoluteSavings > (inrAmount * 0.005) ? 'batch' : 'instant',
      batchInfo: {
        currentSize: batchSize,
        estimatedMultiplier: parseFloat((1 + batchSizeMultiplier * 0.5).toFixed(2))
      }
    };
  }

  async calculateSavings(inrAmount, cryptocurrency, currentBatchSize) {
    const comparison = await this.compareFees(inrAmount, cryptocurrency, currentBatchSize);
    
    return {
      savingsAmount: comparison.savings.absolute,
      savingsPercentage: comparison.savings.percentage,
      estimatedBatchSavings: comparison.savings.estimatedWithBatch,
      breakEvenBatchSize: 3, // Minimum batch size for significant savings
      currentBatchSize,
      potentialAdditionalSavings: comparison.savings.estimatedWithBatch - comparison.savings.absolute
    };
  }

  getFeeStructure() {
    return {
      fees: {
        tradingFee: {
          percentage: FEE_STRUCTURE.TRADING_FEE * 100,
          description: 'Fee charged for executing the trade'
        },
        spread: {
          percentage: FEE_STRUCTURE.SPREAD * 100,
          description: 'Difference between buy and sell price'
        },
        onRampFee: {
          percentage: FEE_STRUCTURE.ONRAMP_FEE * 100,
          description: 'Fee for converting INR to crypto'
        },
        gasFee: {
          base: FEE_STRUCTURE.GAS_FEE_BASE,
          description: 'Network fee for blockchain transaction'
        }
      },
      discounts: {
        batchDiscount: {
          percentage: FEE_STRUCTURE.BATCH_DISCOUNT * 100,
          description: 'Discount on gas fees for batch orders',
          appliesTo: ['gasFee']
        }
      },
      totalInstantFee: '≈ 3.3% + gas',
      totalBatchFee: '≈ 2.8% + reduced gas'
    };
  }

  // Calculate effective price after fees
  async getEffectivePrice(inrAmount, cryptocurrency, orderType = 'instant') {
    const fees = await this.calculateFees(inrAmount, cryptocurrency, orderType);
    const effectivePrice = inrAmount / fees.estimatedCryptoAmount;
    
    return {
      marketPrice: fees.cryptoPrice,
      effectivePrice: parseFloat(effectivePrice.toFixed(2)),
      priceDifference: parseFloat((effectivePrice - fees.cryptoPrice).toFixed(2)),
      percentageImpact: parseFloat(((effectivePrice - fees.cryptoPrice) / fees.cryptoPrice * 100).toFixed(2))
    };
  }
}

module.exports = new FeeService();
