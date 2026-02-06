import React, { useState } from "react";


function ComparisonView({ comparison, onInstant, onPool }) {

  const [selectedPool, setSelectedPool] = useState(null);


  if (!comparison) return null;

  const instant = comparison.instant || {};
  const pools = comparison.pools || [];


  const safe = (v) => (typeof v === "number" ? v : 0);


  const bestPool =
    pools.length > 0
      ? pools.reduce((a, b) =>
          a.totalFee < b.totalFee ? a : b
        )
      : null;



  return (
    <div className="bg-gray-800 p-6 rounded-xl space-y-6">


      {/* HEADER */}
      <div>

        <h2 className="text-2xl font-bold text-purple-400">
          Compare Purchase Options
        </h2>

        <p className="text-gray-400 text-sm">
          Instant vs Optimized Pools
        </p>

      </div>



      {/* INSTANT */}
      <div className="bg-gray-900 p-5 rounded-xl space-y-2">

        <h3 className="text-blue-400 font-semibold text-lg">
          ⚡ Instant Buy
        </h3>


        {[
          ["Trading", instant.tradingFee],
          ["Spread", instant.spread],
          ["On-ramp", instant.onRamp],
          ["Gas", instant.gas],
        ].map(([label, val]) => (

          <div
            key={label}
            className="flex justify-between text-sm"
          >
            <span>{label}</span>
            <span>₹{safe(val).toFixed(0)}</span>
          </div>

        ))}


        <hr className="border-gray-700 my-2" />


        <div className="flex justify-between font-semibold">
          <span>Total</span>
          <span>₹{safe(instant.totalFee).toFixed(0)}</span>
        </div>


        <div className="text-green-400 text-sm mt-1">
          Tokens: {safe(instant.tokens).toFixed(6)}
        </div>

      </div>



      {/* POOLS */}
      <div>

        <h3 className="text-lg font-semibold text-purple-300 mb-3">
          🚀 Available Pools
        </h3>


        <div className="grid md:grid-cols-3 gap-4">

          {pools.map((pool) => (

            <div
              key={pool.id}
              onClick={() => setSelectedPool(pool.id)}
              className={`p-4 rounded-xl cursor-pointer space-y-2 border
                ${
                  selectedPool === pool.id
                    ? "border-purple-500 bg-purple-900/30"
                    : "border-gray-700 bg-gray-900"
                }
              `}
            >

              <div className="flex justify-between items-center">

                <h4 className="font-semibold">
                  {pool.name}
                </h4>

                {bestPool &&
                  bestPool.id === pool.id && (
                    <span className="text-xs bg-green-600 px-2 py-1 rounded">
                      BEST
                    </span>
                  )}

              </div>


              <p className="text-xs text-gray-400">
                Executes in {pool.time}
              </p>


              <div className="text-xs text-gray-400 space-y-1">

                <div className="flex justify-between">
                  <span>Trading</span>
                  <span>₹{safe(pool.tradingFee).toFixed(0)}</span>
                </div>

                <div className="flex justify-between">
                  <span>Spread</span>
                  <span>₹{safe(pool.spread).toFixed(0)}</span>
                </div>

                <div className="flex justify-between">
                  <span>On-ramp</span>
                  <span>₹{safe(pool.onRamp).toFixed(0)}</span>
                </div>

                <div className="flex justify-between">
                  <span>Gas</span>
                  <span>₹{safe(pool.gas).toFixed(0)}</span>
                </div>

              </div>


              <hr className="border-gray-700" />


              <div className="flex justify-between font-semibold text-sm">
                <span>Total</span>
                <span>₹{safe(pool.totalFee).toFixed(0)}</span>
              </div>


              <div className="text-green-400 text-sm">
                Tokens: {safe(pool.tokens).toFixed(6)}
              </div>

            </div>

          ))}

        </div>

      </div>



      {/* ACTIONS */}
      <div className="flex gap-4 mt-4">

        <button
          onClick={onInstant}
          className="flex-1 bg-blue-600 py-3 rounded-xl font-semibold hover:bg-blue-700 transition"
        >
          ⚡ Execute Instantly
        </button>


        <button
          disabled={!selectedPool}
          onClick={onPool}
          className={`flex-1 py-3 rounded-xl font-semibold transition
            ${
              selectedPool
                ? "bg-purple-600 hover:bg-purple-700"
                : "bg-gray-600 cursor-not-allowed"
            }
          `}
        >
          🚀 Join Selected Pool
        </button>

      </div>

    </div>
  );
}

export default ComparisonView;