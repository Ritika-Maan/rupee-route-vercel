// Validation middleware
const validateOrder = (req, res, next) => {
  const { walletAddress, inrAmount, cryptocurrency } = req.body;

  const errors = [];

  // Validate wallet address (basic Ethereum address validation)
  if (!walletAddress) {
    errors.push('Wallet address is required');
  } else if (!/^0x[a-fA-F0-9]{40}$/.test(walletAddress)) {
    errors.push('Invalid wallet address format');
  }

  // Validate INR amount
  if (!inrAmount) {
    errors.push('INR amount is required');
  } else if (isNaN(inrAmount) || parseFloat(inrAmount) <= 0) {
    errors.push('INR amount must be a positive number');
  } else if (parseFloat(inrAmount) < 100) {
    errors.push('Minimum order amount is ₹100');
  } else if (parseFloat(inrAmount) > 10000000) {
    errors.push('Maximum order amount is ₹10,000,000');
  }

  // Validate cryptocurrency
  if (!cryptocurrency) {
    errors.push('Cryptocurrency is required');
  } else {
    const validCryptos = ['BTC', 'ETH', 'USDT', 'BNB', 'SOL', 'XRP', 'ADA', 'MATIC'];
    if (!validCryptos.includes(cryptocurrency.toUpperCase())) {
      errors.push(`Cryptocurrency must be one of: ${validCryptos.join(', ')}`);
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      errors
    });
  }

  next();
};

module.exports = {
  validateOrder
};
