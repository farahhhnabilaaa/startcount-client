import React from "react";
import { useNavigate } from "react-router-dom";

const Dashboard = () => {
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));

  return (
    <div>
      <h1 className="text-3xl font-bold text-blue-600 mb-6">
        Welcome to Your Dashboard 🚀
      </h1>
      <p className="text-lg text-gray-700 mb-6">
        Manage invoices, quotations, purchase orders and delivery orders here.
      </p>

      {/* ✅ Only show for Admin */}
      {currentUser?.role === "admin" && (
        <button
          onClick={() => navigate("/invite")}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
        >
          Invite New User
        </button>
      )}
    </div>
  );
};

export default Dashboard;
