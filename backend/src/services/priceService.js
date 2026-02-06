// Mock price service (in production, use CoinGecko, Binance API, etc.)

const MOCK_PRICES_USD = {
  BTC: 65000,
  ETH: 3500,
  USDT: 1,
  USDC: 1,
  BNB: 580,
  SOL: 140,
  ADA: 0.65,
  DOT: 7.2
};

const USD_TO_INR = 83.25; // Mock exchange rate

class PriceService {
  
  /**
   * Get current price for a cryptocurrency in INR
   */
  static async getPrice(symbol) {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 100));
    
    const usdPrice = MOCK_PRICES_USD[symbol.toUpperCase()];
    if (!usdPrice) {
      throw new Error(`Price not available for ${symbol}`);
    }
    
    const inrPrice = usdPrice * USD_TO_INR;
    
    return {
      symbol: symbol.toUpperCase(),
      usdPrice: parseFloat(usdPrice.toFixed(2)),
      inrPrice: parseFloat(inrPrice.toFixed(2)),
      timestamp: new Date().toISOString(),
      source: 'mock'
    };
  }
  
  /**
   * Get prices for multiple cryptocurrencies
   */
  static async getPrices(symbols) {
    const promises = symbols.map(symbol => this.getPrice(symbol));
    return Promise.all(promises);
  }
  
  /**
   * Get all available cryptocurrencies
   */
  static getAvailableCryptos() {
    return Object.keys(MOCK_PRICES_USD).map(symbol => ({
      symbol,
      name: this.getCryptoName(symbol),
      usdPrice: MOCK_PRICES_USD[symbol],
      inrPrice: parseFloat((MOCK_PRICES_USD[symbol] * USD_TO_INR).toFixed(2))
    }));
  }
  
  /**
   * Helper to get full name of cryptocurrency
   */
  static getCryptoName(symbol) {
    const names = {
      BTC: 'Bitcoin',
      ETH: 'Ethereum',
      USDT: 'Tether',
      USDC: 'USD Coin',
      BNB: 'Binance Coin',
      SOL: 'Solana',
      ADA: 'Cardano',
      DOT: 'Polkadot'
    };
    return names[symbol] || symbol;
  }
  
  /**
   * Calculate token amount from INR
   */
  static async calculateTokenAmount(inrAmount, symbol) {
    const price = await this.getPrice(symbol);
    const tokenAmount = inrAmount / price.inrPrice;
    
    return {
      inrAmount,
      symbol,
      tokenAmount: parseFloat(tokenAmount.toFixed(8)),
      pricePerToken: price.inrPrice
    };
  }
}

module.exports = PriceService;
