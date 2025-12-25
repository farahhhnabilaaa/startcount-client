// src/components/PurchaseOrder.js
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { FiEye, FiEdit, FiTrash } from "react-icons/fi";
import { usePurchaseOrders } from "./PurchaseOrderContext";

// 🔹 helper to read token from localStorage (same style as quotation/invoice)
function getToken() {
  return (
    localStorage.getItem("startcount_token") ||
    localStorage.getItem("token") ||
    ""
  );
}

const PurchaseOrder = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();
  const { purchaseOrders, loading, removePurchaseOrder } = usePurchaseOrders();

  // Filter list based on search term
  const filteredPO = purchaseOrders.filter((po) => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();

    return (
      (po.poNumber || "").toLowerCase().includes(term) ||
      (po.supplier || "").toLowerCase().includes(term) ||
      (po.description || "").toLowerCase().includes(term)
    );
  });

  // 🔴 Delete handler
  const handleDelete = async (id) => {
    const ok = window.confirm(
      "Delete this purchase order? This action cannot be undone."
    );
    if (!ok) return;

    const token = getToken();
    if (!token) {
      alert("No token found. Please log in again.");
      return;
    }

    try {
      await axios.delete(`http://localhost:5000/api/purchase-orders/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      // update context
      removePurchaseOrder(id);
      alert("Purchase order deleted.");
    } catch (err) {
      console.error("Delete PO error:", err.response?.data || err);
      alert(
        err.response?.data?.message ||
          "Failed to delete purchase order. Make sure you are logged in and have permission."
      );
    }
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-blue-600">Purchase Orders</h1>

        <button
          onClick={() => navigate("/purchase-order/new")}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg shadow hover:bg-blue-700"
        >
          + New
        </button>
      </div>

      {/* Search Bar (like Quotation) */}
      <div className="mb-4">
        <input
          type="text"
          placeholder="Search by PO number, supplier, or description"
          className="w-full px-4 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {loading && (
        <p className="text-gray-500 mb-2 text-sm">
          Loading purchase orders...
        </p>
      )}

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border rounded-lg">
          <thead className="bg-gray-200">
            <tr>
              <th className="px-4 py-2 text-left">PO No</th>
              <th className="px-4 py-2 text-left">Date</th>
              <th className="px-4 py-2 text-left">Supplier</th>
              <th className="px-4 py-2 text-left">Description</th>
              <th className="px-4 py-2 text-left">Amount</th>
              <th className="px-4 py-2 text-left">Status</th>
              <th className="px-4 py-2 text-left">Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredPO.length === 0 ? (
              <tr>
                <td colSpan="7" className="text-center p-4 text-gray-500">
                  No purchase orders found
                </td>
              </tr>
            ) : (
              filteredPO.map((po) => (
                <tr key={po._id} className="border-t">
                  <td className="px-4 py-2">
                    {po.poNumber || "(no PO number)"}
                  </td>
                  <td className="px-4 py-2">{po.date}</td>
                  <td className="px-4 py-2">{po.supplier}</td>
                  <td className="px-4 py-2">{po.description}</td>
                  <td className="px-4 py-2">
                    RM {po.total?.toFixed(2) || "0.00"}
                  </td>
                  <td className="px-4 py-2">
                    <span
                      className={`px-2 py-1 rounded text-white ${
                        po.status === "Pending Approval"
                          ? "bg-yellow-500"
                          : po.status === "Approved"
                          ? "bg-green-600"
                          : "bg-gray-500"
                      }`}
                    >
                      {po.status || "Draft"}
                    </span>
                  </td>
                  <td className="px-4 py-2">
                    <div className="flex items-center gap-2">
                      {/* View */}
                      <button
                        onClick={() =>
                          navigate(`/purchase-order/view/${po._id}`)
                        }
                        className="p-2 rounded-full bg-gray-100 hover:bg-gray-200"
                        title="View"
                      >
                        <FiEye className="text-gray-700" />
                      </button>

                      {/* Edit */}
                      <button
                        onClick={() =>
                          navigate(`/purchase-order/edit/${po._id}`)
                        }
                        className="p-2 rounded-full bg-yellow-100 hover:bg-yellow-200"
                        title="Edit"
                      >
                        <FiEdit className="text-yellow-700" />
                      </button>

                      {/* Delete */}
                      <button
                        onClick={() => handleDelete(po._id)}
                        className="p-2 rounded-full bg-red-100 hover:bg-red-200"
                        title="Delete"
                      >
                        <FiTrash className="text-red-600" />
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

export default PurchaseOrder;
