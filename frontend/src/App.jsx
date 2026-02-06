import React, { useState } from "react";

import Landing from "./components/Landing";
import OrderForm from "./components/OrderForm";
import ComparisonView from "./components/ComparisonView";
import BatchWindow from "./components/BatchWindow";
import ExecutionLog from "./components/ExecutionLog";

function App() {

  /* Screens */
  const [screen, setScreen] = useState("landing");

  /* Order */
  const [selectedCrypto, setSelectedCrypto] = useState("BTC");
  const [inrAmount, setInrAmount] = useState("");

  /* Comparison */
  const [comparison, setComparison] = useState(null);

  /* Distribution */
  const [distributionType, setDistributionType] = useState(null);



  /* ===============================
     DEMO COMPARE ENGINE
  =============================== */
  const handleCompare = (amount, symbol) => {

    const inr = Number(amount);

    if (!inr || inr <= 0) {
      alert("Enter valid amount");
      return;
    }

    /* Prices */
    const prices = {
      BTC: 3500000,
      ETH: 180000,
    };

    const price = prices[symbol] || prices.BTC;



    /* ---------- INSTANT ---------- */

    const instantFee = inr * 0.045;

    const instant = {

      tradingFee: instantFee * 0.4,
      spread: instantFee * 0.3,
      onRamp: instantFee * 0.2,
      gas: instantFee * 0.1,

      totalFee: instantFee,

      tokens: (inr - instantFee) / price,
    };



    /* ---------- POOLS ---------- */

    const createPool = (id, name, rate, time) => {

      const fee = inr * rate;

      return {

        id,
        name,
        time,

        tradingFee: fee * 0.4,
        spread: fee * 0.3,
        onRamp: fee * 0.2,
        gas: fee * 0.1,

        totalFee: fee,

        tokens: (inr - fee) / price,
      };
    };


    const pools = [

      createPool("A", "Fast Pool", 0.025, "~5 min"),
      createPool("B", "Balanced Pool", 0.020, "~15 min"),
      createPool("C", "Saver Pool", 0.015, "~30 min"),

    ];



    setComparison({
      instant,
      pools,
    });

    setScreen("compare");
  };



  /* ===============================
     EXECUTIONS
  =============================== */

  const executeInstant = () => {
    setDistributionType("instant");
    setScreen("distribution");
  };


  const executeBatch = () => {
    setDistributionType("pool");
    setScreen("distribution");
  };



  /* ===============================
     LANDING
  =============================== */
  if (screen === "landing") {
    return <Landing onStart={() => setScreen("buy")} />;
  }



  return (
    <div className="min-h-screen bg-gray-900 text-white p-6 space-y-6">


      {/* HEADER */}
      <header className="flex justify-between items-center">

        <h1
          onClick={() => setScreen("landing")}
          className="text-xl font-bold text-purple-400 cursor-pointer"
        >
          RupeeRoute
        </h1>

        <span className="text-sm text-green-400">
          Demo Mode
        </span>

      </header>



      {/* BUY */}
      {screen === "buy" && (

        <OrderForm
          selectedCrypto={selectedCrypto}
          setSelectedCrypto={setSelectedCrypto}
          inrAmount={inrAmount}
          setInrAmount={setInrAmount}
          onCompare={handleCompare}
        />

      )}



      {/* COMPARISON */}
      {screen === "compare" && comparison && (

        <ComparisonView
          comparison={comparison}
          onInstant={executeInstant}
          onPool={() => setScreen("batch")}
        />

      )}



      {/* BATCH WINDOW */}
      {screen === "batch" && (

        <>
          <BatchWindow />

          <button
            onClick={executeBatch}
            className="w-full bg-green-600 py-3 rounded-xl font-semibold"
          >
            Execute Batch
          </button>
        </>

      )}



      {/* DISTRIBUTION */}
      {screen === "distribution" && (

        <>
          <ExecutionLog type={distributionType} />

          <button
            onClick={() => {
              setScreen("buy");
              setComparison(null);
              setDistributionType(null);
            }}
            className="mt-6 w-full bg-purple-600 py-3 rounded-xl font-semibold"
          >
            New Order
          </button>
        </>

      )}

    </div>
  );
}

export default App;