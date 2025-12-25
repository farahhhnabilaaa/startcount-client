// src/components/Invoice.js
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useInvoices } from "./InvoiceContext";
import { FiEye, FiEdit, FiTrash } from "react-icons/fi";

const Invoice = () => {
  const navigate = useNavigate();
  const { invoices, removeInvoice } = useInvoices(); // ⬅️ use removeInvoice
  const [searchTerm, setSearchTerm] = useState("");

  const filteredInvoices = invoices.filter((inv) => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();

    return (
      (inv.invoiceNo || "").toLowerCase().includes(term) ||
      (inv.customer || "").toLowerCase().includes(term) ||
      (inv.description || "").toLowerCase().includes(term)
    );
  });

  // 🔹 Delete handler (no token needed for your current backend)
  const handleDelete = async (id) => {
    const ok = window.confirm(
      "Delete this invoice? This action cannot be undone."
    );
    if (!ok) return;

    try {
      await axios.delete(`http://localhost:5000/api/invoices/${id}`);
      removeInvoice(id); // update context
      alert("Invoice deleted.");
    } catch (err) {
      console.error("Delete invoice error:", err.response?.data || err);
      alert(
        err.response?.data?.message || "Failed to delete invoice. Please try again."
      );
    }
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-blue-600">Invoices</h1>

        <button
          onClick={() => navigate("/invoice/new")}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg shadow hover:bg-blue-700"
        >
          + New
        </button>
      </div>

      {/* Search bar */}
      <div className="mb-6">
        <input
          type="text"
          placeholder="Search by invoice ID, customer, or description"
          className="w-full px-4 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border rounded-lg">
          <thead className="bg-gray-200">
            <tr>
              <th className="px-4 py-2 text-left">Invoice ID</th>
              <th className="px-4 py-2 text-left">Date</th>
              <th className="px-4 py-2 text-left">Customer</th>
              <th className="px-4 py-2 text-left">Description</th>
              <th className="px-4 py-2 text-left">Amount</th>
              <th className="px-4 py-2 text-left">Balance</th>
              <th className="px-4 py-2 text-left">Status</th>
              <th className="px-4 py-2 text-left">Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredInvoices.length === 0 ? (
              <tr>
                <td colSpan="8" className="text-center p-4 text-gray-500">
                  No invoices found
                </td>
              </tr>
            ) : (
              filteredInvoices.map((inv, i) => (
                <tr key={inv._id || i} className="border-t">
                  <td className="px-4 py-2">
                    {inv.invoiceNo || `INV-${i + 1}`}
                  </td>
                  <td className="px-4 py-2">{inv.date}</td>
                  <td className="px-4 py-2">{inv.customer}</td>
                  <td className="px-4 py-2">{inv.description}</td>
                  <td className="px-4 py-2">
                    RM {inv.total?.toFixed(2) || "0.00"}
                  </td>
                  <td className="px-4 py-2">
                    RM {inv.total?.toFixed(2) || "0.00"}
                  </td>
                  <td className="px-4 py-2">
                    <span
                      className={`px-2 py-1 rounded text-white ${
                        inv.status === "Draft"
                          ? "bg-gray-500"
                          : inv.status === "Pending Approval"
                          ? "bg-yellow-500"
                          : inv.status === "Ready"
                          ? "bg-green-600"
                          : "bg-gray-300"
                      }`}
                    >
                      {inv.status || "Draft"}
                    </span>
                  </td>

                  {/* 🔹 Icon actions (View / Edit / Delete) */}
                  <td className="px-4 py-2">
                    <div className="flex items-center space-x-2">
                      {/* View */}
                      <button
                        onClick={() => navigate(`/invoice/view/${inv._id}`)}
                        className="p-2 rounded-full bg-gray-100 hover:bg-gray-200"
                        title="View"
                      >
                        <FiEye className="text-gray-700" />
                      </button>

                      {/* Edit */}
                      <button
                        onClick={() => navigate(`/invoice/edit/${inv._id}`)}
                        className="p-2 rounded-full bg-yellow-100 hover:bg-yellow-200"
                        title="Edit"
                      >
                        <FiEdit className="text-yellow-700" />
                      </button>

                      {/* Delete */}
                      <button
                        onClick={() => handleDelete(inv._id)}
                        className="p-2 rounded-full bg-red-100 hover:bg-red-200"
                        title="Delete"
                      >
                        <FiTrash className="text-red-700" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Invoice;
