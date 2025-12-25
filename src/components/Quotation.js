// src/components/Quotation.js
import React, { useState } from "react";
import { FaSearch } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useQuotations } from "./QuotationContext";
import { FiEye, FiEdit, FiTrash } from "react-icons/fi";


// 🔹 helper to read token from localStorage
function getToken() {
  return (
    localStorage.getItem("startcount_token") ||
    localStorage.getItem("token") ||
    ""
  );
}

const Quotation = () => {
  const [showFilters, setShowFilters] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();
  const { quotations, removeQuotation } = useQuotations();

  const getDisplayDescription = (q) => {
    if (q.description && q.description.trim()) return q.description.trim();
    if (q.rawText && q.rawText.trim()) {
      const firstLine = q.rawText.split(/\r?\n/)[0].trim();
      return firstLine.length > 80 ? firstLine.slice(0, 77) + "..." : firstLine;
    }
    return "-";
  };

  const filtered = quotations.filter((q) => {
    if (!searchTerm) return true;
    const t = searchTerm.toLowerCase();
    return (
      (q.quotationNo || "").toLowerCase().includes(t) ||
      (q.customer || "").toLowerCase().includes(t) ||
      getDisplayDescription(q).toLowerCase().includes(t)
    );
  });

  // 🔴 Delete handler (now with token)
  const handleDelete = async (id) => {
    const ok = window.confirm(
      "Delete this quotation? This action cannot be undone."
    );
    if (!ok) return;

    const token = getToken();
    if (!token) {
      alert("No token found. Please log in again.");
      return;
    }

    try {
      await axios.delete(`http://localhost:5000/api/quotations/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      removeQuotation(id); // update context
      alert("Quotation deleted.");
    } catch (err) {
      console.error("Delete quotation error:", err.response?.data || err);
      alert(
        err.response?.data?.message ||
          "Failed to delete quotation. Make sure you are logged in and have permission."
      );
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold text-blue-600">Quotations</h1>
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300 flex items-center"
          >
            <FaSearch className="mr-2" /> Search
          </button>
          <button
            onClick={() => navigate("/quotation/new")}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg shadow hover:bg-blue-700"
          >
            + New
          </button>
        </div>
      </div>

      {showFilters && (
        <div className="mb-4">
          <input
            type="text"
            className="w-full max-w-sm border rounded p-2"
            placeholder="Search by ID, customer or description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border rounded-lg">
          <thead className="bg-gray-200">
            <tr>
              <th className="px-4 py-2 text-left">Quotation ID</th>
              <th className="px-4 py-2 text-left">Date</th>
              <th className="px-4 py-2 text-left">Customer</th>
              <th className="px-4 py-2 text-left">Description</th>
              <th className="px-4 py-2 text-left">Amount</th>
              <th className="px-4 py-2 text-left">Status</th>
              <th className="px-4 py-2 text-left">Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan="7" className="text-center p-4 text-gray-500">
                  No quotations found
                </td>
              </tr>
            ) : (
              filtered.map((q, i) => (
                <tr key={q._id || i} className="border-t">
                  <td className="px-4 py-2">
                    {q.quotationNo || `QT-${i + 1}`}
                  </td>
                  <td className="px-4 py-2">{q.date}</td>
                  <td className="px-4 py-2">{q.customer}</td>
                  <td className="px-4 py-2 max-w-xs">
                    <span
                      className="block truncate"
                      title={getDisplayDescription(q)}
                    >
                      {getDisplayDescription(q)}
                    </span>
                  </td>
                  <td className="px-4 py-2">
                    RM {(q.total ?? 0).toFixed(2)}
                  </td>
                  <td className="px-4 py-2">
  <span
    className={`px-2 py-1 rounded text-white ${
      q.status === "Draft"
        ? "bg-gray-500"
        : q.status === "Pending Approval"
        ? "bg-yellow-500"
        : q.status === "Ready"
        ? "bg-green-600"
        : q.status === "Approved"
        ? "bg-blue-600"
        : q.status === "Rejected"
        ? "bg-red-500"
        : "bg-gray-300"
    }`}
  >
    {q.status || "Draft"}
  </span>
</td>

                 <td className="px-4 py-2">
  <div className="flex items-center space-x-2">

    {/* View */}
    <button
      onClick={() => navigate(`/quotation/view/${q._id}`)}
      className="p-2 bg-gray-100 hover:bg-gray-200 rounded-full"
      title="View"
    >
      <FiEye size={16} className="text-gray-700" />
    </button>

    {/* Edit */}
    <button
      onClick={() => navigate(`/quotation/edit/${q._id}`)}
      className="p-2 bg-yellow-100 hover:bg-yellow-200 rounded-full"
      title="Edit"
    >
      <FiEdit size={16} className="text-yellow-600" />
    </button>

    {/* Delete */}
    <button
      onClick={() => handleDelete(q._id)}
      className="p-2 bg-red-100 hover:bg-red-200 rounded-full"
      title="Delete"
    >
      <FiTrash size={16} className="text-red-600" />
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

export default Quotation;
