import React from "react";

export const LoadingState: React.FC<{ label?: string }> = ({ label = "Loading" }) => {
  return (
    <div className="p-4 animate-pulse">
      <div className="h-5 w-40 bg-gray-200 rounded mb-3" />
      <div className="h-4 w-64 bg-gray-200 rounded mb-2" />
      <div className="h-4 w-56 bg-gray-200 rounded mb-2" />
      <div className="h-4 w-48 bg-gray-200 rounded" />
      <div className="mt-4 text-sm text-gray-500">{label}…</div>
    </div>
  );
};

export default LoadingState;


