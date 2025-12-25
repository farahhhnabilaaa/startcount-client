// src/components/DeliveryOrder.js
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDeliveryOrders } from "./DeliveryOrderContext";
import { FiEye, FiEdit, FiTrash } from "react-icons/fi";



const DeliveryOrder = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();
  const { deliveryOrders, loading, error, deleteDeliveryOrder } =
    useDeliveryOrders();

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this Delivery Order?")) return;
    try {
      await deleteDeliveryOrder(id);
      alert("Delivery order deleted.");
    } catch (err) {
      console.error(err);
      alert("Failed to delete delivery order.");
    }
  };

  const statusBadge = (status) => {
    let color = "bg-gray-500";
    if (status === "Delivered") color = "bg-green-600";
    else if (status === "Out for Delivery") color = "bg-yellow-500";
    return (
      <span className={`px-2 py-1 rounded text-white ${color}`}>
        {status || "Pending"}
      </span>
    );
  };

  // Filter list based on search
  const filteredDO = deliveryOrders.filter((doItem) => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();

    return (
      (doItem.doNo || "").toLowerCase().includes(term) ||
      (doItem.customer || "").toLowerCase().includes(term) ||
      (doItem.description || "").toLowerCase().includes(term)
    );
  });

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-blue-600">Delivery Orders</h1>
        <button
          onClick={() => navigate("/delivery-order/new")}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg shadow hover:bg-blue-700"
        >
          + New
        </button>
      </div>

      {/* Search Bar (like Quotation) */}
      <div className="mb-4">
        <input
          type="text"
          placeholder="Search by DO no, customer, or description"
          className="w-full px-4 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {loading && <p className="text-gray-500 mb-2">Loading...</p>}
      {error && <p className="text-red-500 mb-2">{error}</p>}

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border rounded-lg">
          <thead className="bg-gray-200">
            <tr>
              <th className="px-4 py-2 text-left">DO No.</th>
              <th className="px-4 py-2 text-left">Date</th>
              <th className="px-4 py-2 text-left">Customer</th>
              <th className="px-4 py-2 text-left">Description</th>
              <th className="px-4 py-2 text-left">Status</th>
              <th className="px-4 py-2 text-left">Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredDO.length === 0 ? (
              <tr>
                <td colSpan="6" className="text-center p-4 text-gray-500">
                  No delivery orders found
                </td>
              </tr>
            ) : (
              filteredDO.map((doItem) => (
                <tr key={doItem._id} className="border-t">
                  <td className="px-4 py-2">{doItem.doNo}</td>
                  <td className="px-4 py-2">{doItem.date}</td>
                  <td className="px-4 py-2">{doItem.customer}</td>
                  <td className="px-4 py-2">{doItem.description}</td>
                  <td className="px-4 py-2">{statusBadge(doItem.status)}</td>
                 <td className="px-4 py-2">
  <div className="flex items-center space-x-2">

    {/* View */}
    <button
      onClick={() => navigate(`/delivery-order/view/${doItem._id}`)}
      className="p-2 bg-gray-100 hover:bg-gray-200 rounded-full"
      title="View"
    >
      <FiEye size={16} className="text-gray-700" />
    </button>

    {/* Edit */}
    <button
      onClick={() => navigate(`/delivery-order/edit/${doItem._id}`)}
      className="p-2 bg-yellow-100 hover:bg-yellow-200 rounded-full"
      title="Edit"
    >
      <FiEdit size={16} className="text-yellow-600" />
    </button>

    {/* Delete */}
    <button
      onClick={() => handleDelete(doItem._id)}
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

export default DeliveryOrder;
