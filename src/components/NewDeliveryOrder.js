// src/components/NewDeliveryOrder.js
import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useDeliveryOrders } from "./DeliveryOrderContext";

const NewDeliveryOrder = () => {
  const { deliveryOrders, addDeliveryOrder, updateDeliveryOrder } =
    useDeliveryOrders();

  const { id } = useParams();
  const navigate = useNavigate();

  const existingDO = deliveryOrders.find((o) => o._id === id) || null;

  // ensure we always have at least one item row
  const ensureItems = (items) =>
    items && items.length ? items : [{ item: "", quantity: 1 }];

  const [formData, setFormData] = useState(
    existingDO
      ? {
          ...existingDO,
          items: ensureItems(existingDO.items),
        }
      : {
          doNo: "",
          date: "",
          customer: "",
          customerAddress: "",
          reference: "",
          remarks: "",
          items: [{ item: "", quantity: 1 }],
          status: "Out for Delivery",
        }
  );

  useEffect(() => {
    if (existingDO) {
      setFormData({
        ...existingDO,
        items: ensureItems(existingDO.items),
      });
    }
  }, [existingDO]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  // items helpers
  const handleItemChange = (index, field, value) => {
    setFormData((prev) => {
      const items = [...(prev.items || [])];
      items[index] = { ...items[index], [field]: value };
      return { ...prev, items };
    });
  };

  const addItemRow = () => {
    setFormData((prev) => ({
      ...prev,
      items: [...(prev.items || []), { item: "", quantity: 1 }],
    }));
  };

  const removeItemRow = (index) => {
    setFormData((prev) => {
      const items = [...(prev.items || [])];
      items.splice(index, 1);
      return { ...prev, items: ensureItems(items) };
    });
  };

  // 🔢 Auto-generate DO number if empty
  const generateDoNumber = () => {
    const now = new Date();
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const yy = String(now.getFullYear()).slice(-2);
    const seq = String(deliveryOrders.length + 1).padStart(3, "0");
    // Example: DO/11/25/003
    return `DO/${mm}/${yy}/${seq}`;
  };

  const handleSave = async () => {
    try {
      const payload = {
        ...formData,
        doNo: formData.doNo || generateDoNumber(),
        items: ensureItems(formData.items),
      };

      if (existingDO) {
        await updateDeliveryOrder(existingDO._id, payload);
      } else {
        await addDeliveryOrder(payload);
      }

      alert("Delivery order saved.");
      navigate("/delivery-order");
    } catch (err) {
      console.error("Save DO error:", err.response?.data || err);
      alert("Failed to save delivery order.");
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">
        {existingDO ? "Edit Delivery Order 🚚" : "New Delivery Order 🚚"}
      </h1>

      {/* Top form */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div>
          <label className="block mb-1">DO No.</label>
          <input
            type="text"
            className="border rounded p-2 w-full"
            value={formData.doNo}
            onChange={(e) => handleChange("doNo", e.target.value)}
            placeholder="Auto-generate if left empty"
          />
        </div>
        <div>
          <label className="block mb-1">Date</label>
          <input
            type="date"
            className="border rounded p-2 w-full"
            value={formData.date}
            onChange={(e) => handleChange("date", e.target.value)}
          />
        </div>
        <div>
          <label className="block mb-1">Customer</label>
          <input
            type="text"
            className="border rounded p-2 w-full"
            value={formData.customer}
            onChange={(e) => handleChange("customer", e.target.value)}
          />
        </div>
        <div>
          <label className="block mb-1">Customer Address</label>
          <textarea
            className="border rounded p-2 w-full"
            rows={3}
            value={formData.customerAddress}
            onChange={(e) => handleChange("customerAddress", e.target.value)}
          />
        </div>
        <div>
          <label className="block mb-1">Reference (PO / Invoice)</label>
          <input
            type="text"
            className="border rounded p-2 w-full"
            value={formData.reference}
            onChange={(e) => handleChange("reference", e.target.value)}
          />
        </div>
        <div>
          <label className="block mb-1">Remarks</label>
          <input
            type="text"
            className="border rounded p-2 w-full"
            value={formData.remarks}
            onChange={(e) => handleChange("remarks", e.target.value)}
          />
        </div>
      </div>

      {/* Items table */}
      <h2 className="text-xl font-semibold mb-2">Items</h2>

      <table className="w-full bg-white border rounded-lg mb-3 text-sm">
        <thead>
          <tr className="bg-gray-100">
            <th className="p-2 border w-12 text-center">#</th>
            <th className="p-2 border text-left">Item</th>
            <th className="p-2 border w-24 text-center">Qty</th>
            <th className="p-2 border w-10"></th>
          </tr>
        </thead>
        <tbody>
          {(formData.items || []).map((item, index) => (
            <tr key={index}>
              <td className="border p-2 text-center">{index + 1}</td>
              <td className="border p-2">
                <input
                  type="text"
                  className="w-full border rounded px-2 py-1"
                  value={item.item}
                  onChange={(e) =>
                    handleItemChange(index, "item", e.target.value)
                  }
                />
              </td>
              <td className="border p-2 text-center">
                <input
                  type="number"
                  min="1"
                  className="w-full border rounded px-2 py-1 text-center"
                  value={item.quantity}
                  onChange={(e) =>
                    handleItemChange(
                      index,
                      "quantity",
                      Number(e.target.value) || 1
                    )
                  }
                />
              </td>
              <td className="border p-2 text-center">
                {formData.items.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeItemRow(index)}
                    className="text-red-500 hover:text-red-700 text-lg"
                    title="Remove item"
                  >
                    ✕
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <button
        type="button"
        onClick={addItemRow}
        className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded border text-sm mb-6"
      >
        + Add Item
      </button>

      {/* Status + actions */}
      <div className="mb-4">
        <label className="block mb-1">Status</label>
        <select
          className="border p-2 rounded"
          value={formData.status}
          onChange={(e) => handleChange("status", e.target.value)}
        >
          <option value="Pending">Pending</option>
          <option value="Out for Delivery">Out for Delivery</option>
          <option value="Delivered">Delivered</option>
        </select>
      </div>

      <div className="flex justify-between mt-4">
        <button
          onClick={() => navigate("/delivery-order")}
          className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
        >
          ← Back
        </button>
        <button
          onClick={handleSave}
          className="px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700"
        >
          💾 {existingDO ? "Update Delivery Order" : "Save Delivery Order"}
        </button>
      </div>
    </div>
  );
};

export default NewDeliveryOrder;
