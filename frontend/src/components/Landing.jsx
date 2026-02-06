import React from "react";

function Landing({ onStart }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-900 text-white px-6">

      <h1 className="text-5xl font-bold text-purple-400 mb-4">
        RupeeRoute
      </h1>

      <p className="text-lg text-gray-300 mb-8 text-center max-w-xl">
        Optimize your crypto purchases using batch execution.
        Save fees. Get more crypto. No middlemen.
      </p>

      <button
        onClick={onStart}
        className="px-8 py-3 bg-purple-600 hover:bg-purple-700 rounded-xl text-lg font-semibold transition"
      >
        🚀 Start Optimizing
      </button>

      <p className="mt-6 text-sm text-gray-500">
        Demo Mode • No Real Money Used
      </p>

    </div>
  );
}

export default Landing;
