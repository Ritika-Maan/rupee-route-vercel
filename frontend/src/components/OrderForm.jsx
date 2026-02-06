import React, { useState, useEffect } from 'react';
import api from '../services/api';

const CRYPTOS = [
  { symbol: 'BTC', name: 'Bitcoin', icon: '₿' },
  { symbol: 'ETH', name: 'Ethereum', icon: 'Ξ' },
  { symbol: 'USDT', name: 'Tether', icon: '₮' },
  { symbol: 'USDC', name: 'USD Coin', icon: '$' }
];

function OrderForm({
  selectedCrypto,
  setSelectedCrypto,
  inrAmount,
  setInrAmount,
  onCompare
}) {

  const [prices, setPrices] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchPrices();

    const interval = setInterval(fetchPrices, 10000);

    return () => clearInterval(interval);
  }, []);

  /**
   * Fetch crypto prices from backend (Demo Mode friendly)
   */
  const fetchPrices = async () => {
    try {

      const res = await api.get('/pricing/cryptos');

      const priceMap = {};

      res.data.forEach((crypto) => {
        priceMap[crypto.symbol] = crypto.inrPrice;
      });

      setPrices(priceMap);

    } catch (error) {
      console.error('Error fetching prices:', error);
    }
  };

  /**
   * Handle compare button
   */
  const handleCompare = async () => {

    if (!inrAmount || parseFloat(inrAmount) <= 0) {
      alert('Please enter a valid amount');
      return;
    }

    setLoading(true);

    await onCompare(inrAmount, selectedCrypto);

    setLoading(false);
  };

  return (
    <div className="crypto-card">

      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-indigo-600 rounded-lg flex items-center justify-center">
          <svg
            className="w-6 h-6 text-white"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>

        <div>
          <h2 className="text-xl font-bold text-white">
            Create Order
          </h2>

          <p className="text-sm text-purple-300">
            Enter amount and select crypto
          </p>
        </div>
      </div>

      <div className="space-y-4">

        {/* Amount Input */}
        <div>
          <label className="block text-sm font-semibold text-purple-300 mb-2">
            Amount (INR)
          </label>

          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-purple-400 font-bold text-lg">
              ₹
            </span>

            <input
              type="number"
              value={inrAmount}
              onChange={(e) => setInrAmount(e.target.value)}
              placeholder="10000"
              className="w-full glass pl-10 pr-4 py-3 rounded-xl text-white placeholder-purple-400/50 
                       focus:outline-none focus:border-purple-500/60 transition-all text-lg font-semibold"
            />
          </div>
        </div>

        {/* Crypto Selection */}
        <div>
          <label className="block text-sm font-semibold text-purple-300 mb-2">
            Cryptocurrency
          </label>

          <div className="grid grid-cols-2 gap-3">

            {CRYPTOS.map((crypto) => (

              <button
                key={crypto.symbol}
                onClick={() => setSelectedCrypto(crypto.symbol)}
                className={`p-4 rounded-xl border-2 transition-all duration-300 ${
                  selectedCrypto === crypto.symbol
                    ? 'border-purple-500 bg-purple-500/20 glow'
                    : 'border-purple-500/20 bg-slate-800/50 hover:border-purple-500/40'
                }`}
              >

                <div className="flex items-center justify-between mb-2">

                  <span className="text-2xl">
                    {crypto.icon}
                  </span>

                  {selectedCrypto === crypto.symbol && (

                    <svg
                      className="w-5 h-5 text-purple-400"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                        clipRule="evenodd"
                      />
                    </svg>

                  )}
                </div>

                <div className="text-left">

                  <p className="text-white font-bold text-sm">
                    {crypto.symbol}
                  </p>

                  <p className="text-purple-300 text-xs">
                    {crypto.name}
                  </p>

                  {prices[crypto.symbol] && (

                    <p className="text-purple-400 text-xs mt-1">
                      ₹{prices[crypto.symbol].toLocaleString()}
                    </p>

                  )}
                </div>

              </button>

            ))}

          </div>
        </div>

        {/* Compare Button */}
        <button
          onClick={handleCompare}
          disabled={loading}
          className="w-full btn-primary flex items-center justify-center gap-2"
        >

          {loading ? (

            <>
              <svg
                className="animate-spin h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>

              Calculating...

            </>

          ) : (

            <>
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                />
              </svg>

              Compare Options

            </>

          )}

        </button>

      </div>

    </div>
  );
}

export default OrderForm;