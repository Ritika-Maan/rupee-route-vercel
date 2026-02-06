import React, { useState } from "react";

import WalletConnect from "./components/WalletConnect";
import OrderForm from "./components/OrderForm";
import ComparisonView from "./components/ComparisonView";
import BatchWindow from "./components/BatchWindow";
import Dashboard from "./components/Dashboard";
import ExecutionLog from "./components/ExecutionLog";

import api from "./services/api";

function App() {

  // Wallet (Demo)
  const [account, setAccount] = useState("");
  const [connected, setConnected] = useState(false);

  // Order state
  const [selectedCrypto, setSelectedCrypto] = useState("BTC");
  const [inrAmount, setInrAmount] = useState("");

  // Comparison result
  const [comparison, setComparison] = useState(null);

  /**
   * Compare instant vs batch
   */
  const handleCompare = async (amount, symbol) => {
    try {

      const res = await api.post("/orders/compare", {
        inrAmount: Number(amount),
        symbol
      });

      setComparison(res.data);

    } catch (err) {
      console.error("Compare error:", err);
      alert("Compare failed. Backend error.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white">

      {/* Header */}
      <header className="bg-gray-800 p-4 flex justify-between items-center">

        <h1 className="text-xl font-bold text-green-400">
          RupeeRoute (Demo Mode)
        </h1>

        <WalletConnect
          setAccount={setAccount}
          setConnected={setConnected}
        />

      </header>

      {/* Main Content */}
      <main className="p-6 space-y-6">

        {/* Order Form */}
        <OrderForm
          selectedCrypto={selectedCrypto}
          setSelectedCrypto={setSelectedCrypto}
          inrAmount={inrAmount}
          setInrAmount={setInrAmount}
          onCompare={handleCompare}
        />

        {/* Comparison Result */}
        {comparison && (
          <ComparisonView comparison={comparison} />
        )}

        {/* Active Batch */}
        <BatchWindow />

        {/* User Dashboard */}
        <Dashboard account={account} />

        {/* Execution Logs */}
        <ExecutionLog />

      </main>

    </div>
  );
}

export default App;