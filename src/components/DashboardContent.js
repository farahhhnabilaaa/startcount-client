import React from "react";

const DashboardContent = () => {
  return (
    <div className="p-6 flex-1">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-blue-100 p-6 rounded-lg shadow">
          <h3 className="font-semibold">Invoices</h3>
          <p className="text-sm text-gray-600">Coming Due</p>
          <p className="text-2xl font-bold text-blue-800">RM 10,530</p>
        </div>
        <div className="bg-blue-100 p-6 rounded-lg shadow">
          <h3 className="font-semibold">Invoices</h3>
          <p className="text-sm text-gray-600">Overdue</p>
          <p className="text-2xl font-bold text-blue-800">RM 2,109</p>
        </div>
        <div className="bg-blue-100 p-6 rounded-lg shadow">
          <h3 className="font-semibold">Quotation</h3>
          <p className="text-sm text-gray-600">To Approve</p>
          <p className="text-2xl font-bold text-blue-800">13</p>
        </div>
      </div>
    </div>
  );
};

export default DashboardContent;
