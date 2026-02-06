import React, { useEffect } from "react";

const DEMO_WALLET = "0xDEMO_USER_123456789";

const WalletConnect = ({ setAccount, setConnected }) => {

  useEffect(() => {
    // Auto connect in demo mode
    setAccount(DEMO_WALLET);
    setConnected(true);
  }, [setAccount, setConnected]);

  return (
    <div className="flex items-center space-x-2">
      <div className="px-3 py-1 bg-green-600 text-white rounded text-sm">
        Demo Wallet Connected
      </div>

      <div className="text-xs text-gray-400">
        {DEMO_WALLET.slice(0, 10)}...
      </div>
    </div>
  );
};

export default WalletConnect;
