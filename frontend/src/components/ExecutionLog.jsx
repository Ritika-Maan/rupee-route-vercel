import React from "react";

function ExecutionLog({ type = "instant" }) {
  // Default to instant if undefined (prevents crash)

  const instantUsers = [
    {
      name: "You",
      city: "Bangalore",
      wallet: "0xA91...F21",
      amount: "0.00273 BTC",
    },
  ];

  const pooledUsers = [
    {
      name: "Aarav",
      city: "Mumbai",
      wallet: "0xA12...9F3",
      amount: "0.00280 BTC",
    },
    {
      name: "Neha",
      city: "Delhi",
      wallet: "0xB98...2D1",
      amount: "0.00275 BTC",
    },
    {
      name: "Rohan",
      city: "Jaipur",
      wallet: "0xC77...5A8",
      amount: "0.00278 BTC",
    },
    {
      name: "Priya",
      city: "Pune",
      wallet: "0xD55...8K2",
      amount: "0.00282 BTC",
    },
    {
      name: "You",
      city: "Bangalore",
      wallet: "0xYOU...777",
      amount: "0.00286 BTC",
    },
  ];

  const users = type === "pool" ? pooledUsers : instantUsers;

  const txHash =
    type === "pool"
      ? "0xPOOL_TX_92A7X91B"
      : "0xINSTANT_TX_48B1K7Q";


  return (
    <div className="bg-gray-800 p-6 rounded-xl space-y-6">


      {/* HEADER */}
      <div>
        <h2 className="text-2xl font-bold text-purple-400">
          Distribution Summary
        </h2>

        <p className="text-sm text-gray-400">
          {type === "pool"
            ? "Pooled Batch Execution"
            : "Instant Execution"}
        </p>
      </div>



      {/* LIST */}
      <div className="space-y-3">

        {users.map((u, index) => (

          <div
            key={index}
            className="flex justify-between items-center bg-gray-900 p-3 rounded-lg"
          >

            <div>
              <p className="font-semibold">
                {u.name} ({u.city})
              </p>

              <p className="text-xs text-gray-400">
                {u.wallet}
              </p>
            </div>


            <span className="text-green-400 font-semibold">
              {u.amount}
            </span>

          </div>

        ))}

      </div>



      {/* TX */}
      <div className="text-sm text-gray-400 border-t border-gray-700 pt-3">

        <p>
          Transaction Hash:
        </p>

        <p className="font-mono text-green-400 break-all">
          {txHash}
        </p>

      </div>

    </div>
  );
}

export default ExecutionLog;