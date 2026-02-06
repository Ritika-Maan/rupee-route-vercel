// Simulated crypto prices (in production, use real API like CoinGecko)
// Base prices in USD
const BASE_PRICES = {
  BTC: 95000,
  ETH: 3200,
  USDT: 1,
  BNB: 590,
  SOL: 185,
  XRP: 2.1,
  ADA: 0.95,
  MATIC: 0.85
};

// USD to INR conversion rate
const USD_TO_INR = 83.5;

// Supported cryptocurrencies
const SUPPORTED_CRYPTOS = [
  {
    symbol: 'BTC',
    name: 'Bitcoin',
    icon: '₿',
    decimals: 8,
    network: 'Bitcoin'
  },
  {
    symbol: 'ETH',
    name: 'Ethereum',
    icon: 'Ξ',
    decimals: 18,
    network: 'Ethereum'
  },
  {
    symbol: 'USDT',
    name: 'Tether',
    icon: '₮',
    decimals: 6,
    network: 'Ethereum'
  },
  {
    symbol: 'BNB',
    name: 'Binance Coin',
    icon: 'BNB',
    decimals: 18,
    network: 'BSC'
  },
  {
    symbol: 'SOL',
    name: 'Solana',
    icon: 'SOL',
    decimals: 9,
    network: 'Solana'
  },
  {
    symbol: 'XRP',
    name: 'Ripple',
    icon: 'XRP',
    decimals: 6,
    network: 'Ripple'
  },
  {
    symbol: 'ADA',
    name: 'Cardano',
    icon: 'ADA',
    decimals: 6,
    network: 'Cardano'
  },
  {
    symbol: 'MATIC',
    name: 'Polygon',
    icon: 'MATIC',
    decimals: 18,
    network: 'Polygon'
  }
];

class CryptoService {
  constructor() {
    // Simulate price fluctuations
    this._startPriceSimulation();
  }

  async getPrices(symbols) {
    const prices = {};
    
    for (const symbol of symbols) {
      const price = await this.getPrice(symbol);
      prices[symbol] = price;
    }

    return prices;
  }

  async getPrice(symbol) {
    const upperSymbol = symbol.toUpperCase();
    
    if (!BASE_PRICES[upperSymbol]) {
      throw new Error(`Cryptocurrency ${symbol} not supported`);
    }

    const cryptoInfo = SUPPORTED_CRYPTOS.find(c => c.symbol === upperSymbol);
    
    // Get base price with simulated fluctuation
    const basePrice = BASE_PRICES[upperSymbol];
    const fluctuation = (Math.random() - 0.5) * 0.02; // ±1% fluctuation
    const currentUsdPrice = basePrice * (1 + fluctuation);
    const currentInrPrice = currentUsdPrice * USD_TO_INR;

    // Simulate 24h change
    const change24h = (Math.random() - 0.5) * 10; // ±5%
    
    return {
      symbol: upperSymbol,
      name: cryptoInfo.name,
      usd: parseFloat(currentUsdPrice.toFixed(2)),
      inr: parseFloat(currentInrPrice.toFixed(2)),
      change24h: parseFloat(change24h.toFixed(2)),
      lastUpdated: new Date().toISOString()
    };
  }

  async convertINRtoCrypto(inrAmount, cryptocurrency) {
    const price = await this.getPrice(cryptocurrency);
    const cryptoAmount = inrAmount / price.inr;

    return {
      inrAmount,
      cryptocurrency: price.symbol,
      cryptoAmount: parseFloat(cryptoAmount.toFixed(8)),
      pricePerUnit: price.inr,
      timestamp: new Date().toISOString()
    };
  }

  getSupportedCryptos() {
    return SUPPORTED_CRYPTOS.map(crypto => ({
      ...crypto,
      currentPrice: BASE_PRICES[crypto.symbol] * USD_TO_INR
    }));
  }

  getCryptoInfo(symbol) {
    return SUPPORTED_CRYPTOS.find(c => c.symbol === symbol.toUpperCase());
  }

  _startPriceSimulation() {
    // Update prices slightly every 10 seconds to simulate market movement
    setInterval(() => {
      Object.keys(BASE_PRICES).forEach(symbol => {
        const fluctuation = (Math.random() - 0.5) * 0.001; // ±0.05% change
        BASE_PRICES[symbol] *= (1 + fluctuation);
      });
    }, 10000);
  }

  // Get market summary
  async getMarketSummary() {
    const prices = await this.getPrices(Object.keys(BASE_PRICES));
    
    return {
      totalMarketCap: '2.1T USD', // Simulated
      btcDominance: 52.3,
      ethDominance: 16.8,
      prices,
      lastUpdated: new Date().toISOString()
    };
  }

  // Get historical data (simulated)
  async getHistoricalData(symbol, period = '24h') {
    const price = await this.getPrice(symbol);
    const dataPoints = period === '24h' ? 24 : 7;
    const data = [];

    for (let i = 0; i < dataPoints; i++) {
      const fluctuation = (Math.random() - 0.5) * 0.05;
      const historicalPrice = price.inr * (1 + fluctuation);
      
      data.push({
        timestamp: new Date(Date.now() - (dataPoints - i) * 3600000).toISOString(),
        price: parseFloat(historicalPrice.toFixed(2))
      });
    }

    return {
      symbol,
      period,
      data
    };
  }
}

module.exports = new CryptoService();
