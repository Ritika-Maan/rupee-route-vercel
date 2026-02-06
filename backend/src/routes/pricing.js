const express = require('express');
const router = express.Router();

const DEMO_MODE = process.env.DEMO_MODE === "true";

const PriceService = require('../services/priceService');

/**
 * Fake prices for demo mode
 */
const DEMO_PRICES = {
  BTC: { symbol: "BTC", inrPrice: 3500000, source: "demo" },
  ETH: { symbol: "ETH", inrPrice: 180000, source: "demo" },
  USDT: { symbol: "USDT", inrPrice: 83, source: "demo" },
  USDC: { symbol: "USDC", inrPrice: 83, source: "demo" }
};

/**
 * GET /api/pricing/crypto/:symbol
 */
router.get('/crypto/:symbol', async (req, res) => {
  try {

    const symbol = req.params.symbol.toUpperCase();

    // DEMO MODE
    if (DEMO_MODE) {
      const price = DEMO_PRICES[symbol];

      if (!price) {
        return res.status(404).json({ error: "Crypto not supported" });
      }

      return res.json(price);
    }

    // LIVE MODE
    const price = await PriceService.getPrice(symbol);
    res.json(price);

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/pricing/cryptos
 */
router.get('/cryptos', (req, res) => {
  try {

    // DEMO MODE
    if (DEMO_MODE) {
      return res.json(Object.values(DEMO_PRICES));
    }

    // LIVE MODE
    const cryptos = PriceService.getAvailableCryptos();
    res.json(cryptos);

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/pricing/calculate
 */
router.post('/calculate', async (req, res) => {
  try {

    const { inrAmount, symbol } = req.body;

    if (!inrAmount || !symbol) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const sym = symbol.toUpperCase();

    // DEMO MODE
    if (DEMO_MODE) {
      const price = DEMO_PRICES[sym];

      if (!price) {
        return res.status(404).json({ error: "Crypto not supported" });
      }

      const tokens = parseFloat(
        (inrAmount / price.inrPrice).toFixed(8)
      );

      return res.json({
        symbol: sym,
        inrAmount: parseFloat(inrAmount),
        inrPrice: price.inrPrice,
        tokensReceived: tokens,
        source: "demo"
      });
    }

    // LIVE MODE
    const result = await PriceService.calculateTokenAmount(inrAmount, sym);
    res.json(result);

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

