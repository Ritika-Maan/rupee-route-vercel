import React, { useEffect, useState } from "react";

function BatchWindow({ onExecute }) {

  const maxUsers = 5;
  const [users, setUsers] = useState(2);



  /* Simulate users joining */
  useEffect(() => {

    if (users < maxUsers) {

      const timer = setTimeout(() => {
        setUsers(prev => prev + 1);
      }, 2000);

      return () => clearTimeout(timer);
    }

  }, [users]);


  const progress = (users / maxUsers) * 100;


  return (
    <div className="bg-gray-800 p-6 rounded-xl space-y-6">


      {/* HEADER */}
      <div className="flex justify-between items-center">

        <div>
          <h2 className="text-xl font-bold text-purple-400">
            🚀 Active Batch Pool
          </h2>

          <p className="text-sm text-gray-400">
            Pooling users for lower fees
          </p>
        </div>

        {users >= 4 && (
          <span className="bg-yellow-500 text-black text-xs px-2 py-1 rounded-full">
            Almost Full
          </span>
        )}

      </div>



      {/* PROGRESS */}
      <div className="space-y-2">

        <div className="flex justify-between text-sm">
          <span>Participants</span>
          <span>{users}/{maxUsers}</span>
        </div>

        <div className="w-full bg-gray-700 h-3 rounded-full overflow-hidden">

          <div
            className="bg-green-500 h-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />

        </div>

      </div>



      {/* USERS */}
      <div className="space-y-3">

        {[
          "Aarav (Mumbai)",
          "Neha (Delhi)",
          "Rohan (Jaipur)",
          "You (Bangalore)",
          "Priya (Pune)"
        ].slice(0, users).map((u, i) => (

          <div
            key={i}
            className="flex justify-between items-center bg-gray-900 p-3 rounded-lg"
          >

            <span>{u}</span>

            <span className="text-green-400 text-sm">
              Joined
            </span>

          </div>

        ))}

      </div>



      {/* STATUS */}
      <div className="text-center text-sm text-gray-400">

        {users < maxUsers
          ? "Waiting for more users..."
          : "Batch ready 🚀"}

      </div>



      {/* EXECUTE BUTTON */}
      <button
        disabled={users < maxUsers}
        onClick={onExecute}
        className={`w-full py-3 rounded-xl font-semibold transition-all

          ${users < maxUsers
            ? "bg-gray-600 cursor-not-allowed"
            : "bg-green-600 hover:bg-green-700"}
        `}
      >
        {users < maxUsers
          ? "Waiting for Pool..."
          : "Execute Batch"}
      </button>

    </div>
  );
}

export default BatchWindow;