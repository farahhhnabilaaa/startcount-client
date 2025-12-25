// src/components/NewPurchaseOrder.js
import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { usePurchaseOrders } from "./PurchaseOrderContext";

const NewPurchaseOrder = () => {
  const { purchaseOrders, addPurchaseOrder, updatePurchaseOrder } =
    usePurchaseOrders();
  const navigate = useNavigate();
  const { id } = useParams(); // Mongo _id when editing

  // If editing: find PO by _id
  const existingPO =
    id !== undefined ? purchaseOrders.find((po) => po._id === id) : null;

  const tabs = ["supplier", "general", "items", "payment", "controls"];
  const [activeStep, setActiveStep] = useState(0);

  const [formData, setFormData] = useState(
    existingPO || {
      supplier: "",
      supplierAddress: "",
      poNumber: "",
      date: "",
      description: "",
      items: [{ item: "", quantity: 1, price: 0 }],
      term: "",
      deliveryDate: "",
      status: "Draft",
      total: 0,
    }
  );

  // when context later loads existingPO, sync into form
  useEffect(() => {
    if (existingPO) {
      setFormData((prev) => ({
        ...prev,
        ...existingPO,
        items:
          existingPO.items && existingPO.items.length > 0
            ? existingPO.items
            : [{ item: "", quantity: 1, price: 0 }],
      }));
    }
  }, [existingPO]);

  const handleChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
  };

  // 🔹 Reusable helpers for items
  const recalcTotal = (items) => {
    return (
      items?.reduce(
        (sum, i) =>
          sum +
          (Number(i.quantity) || 0) * (Number(i.price) || 0),
        0
      ) || 0
    );
  };

  const handleItemChange = (index, field, value) => {
    const updated = [...formData.items];

    if (field === "quantity" || field === "price") {
      updated[index][field] = Number(value) || 0;
    } else {
      updated[index][field] = value;
    }

    setFormData((prev) => ({
      ...prev,
      items: updated,
      total: recalcTotal(updated),
    }));
  };

  const handleAddItem = () => {
    const updated = [
      ...formData.items,
      { item: "", quantity: 1, price: 0 },
    ];
    setFormData((prev) => ({
      ...prev,
      items: updated,
      total: recalcTotal(updated),
    }));
  };

  const handleRemoveItem = (index) => {
    const updated = formData.items.filter((_, i) => i !== index);
    setFormData((prev) => ({
      ...prev,
      items: updated.length
        ? updated
        : [{ item: "", quantity: 1, price: 0 }],
      total: recalcTotal(updated.length ? updated : [
        { item: "", quantity: 1, price: 0 },
      ]),
    }));
  };

  // 🔥 Save to backend (create / update)
  const handleSave = async () => {
    // recalc in case user didn’t touch items tab
    const total = recalcTotal(formData.items);
    const data = { ...formData, total };

    try {
      if (existingPO) {
        const res = await axios.put(
          `http://localhost:5000/api/purchase-orders/${existingPO._id}`,
          data
        );
        updatePurchaseOrder(existingPO._id, res.data);
        alert("Purchase order updated.");
      } else {
        const res = await axios.post(
          "http://localhost:5000/api/purchase-orders",
          data
        );
        addPurchaseOrder(res.data);
        alert("Purchase order created.");
      }

      navigate("/purchase-order");
    } catch (err) {
      console.error("Save PO error:", err.response?.data || err);
      alert("Failed to save purchase order.");
    }
  };

  const renderStep = () => {
    switch (tabs[activeStep]) {
      case "supplier":
        return (
          <div>
            <h2 className="text-xl font-semibold mb-4">
              Supplier Details
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block">Supplier Name</label>
                <input
                  type="text"
                  className="border rounded p-2 w-full"
                  value={formData.supplier}
                  onChange={(e) =>
                    handleChange("supplier", e.target.value)
                  }
                />
              </div>
              <div>
                <label className="block">Supplier Address</label>
                <textarea
                  className="border rounded p-2 w-full"
                  value={formData.supplierAddress}
                  onChange={(e) =>
                    handleChange("supplierAddress", e.target.value)
                  }
                />
              </div>
            </div>
          </div>
        );

      case "general":
        return (
          <div>
            <h2 className="text-xl font-semibold mb-4">General Info</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block">PO Number</label>
                <input
                  disabled
                  className="border rounded p-2 w-full bg-gray-100"
                  value={
                    formData.poNumber || "(Auto-generated on Save)"
                  }
                />
              </div>

              <div>
                <label className="block">Date</label>
                <input
                  type="date"
                  className="border rounded p-2 w-full"
                  value={formData.date}
                  onChange={(e) =>
                    handleChange("date", e.target.value)
                  }
                />
              </div>
              <div className="col-span-2">
                <label className="block">Description</label>
                <input
                  type="text"
                  className="border rounded p-2 w-full"
                  value={formData.description}
                  onChange={(e) =>
                    handleChange("description", e.target.value)
                  }
                />
              </div>
            </div>
          </div>
        );

      case "items":
        return (
          <div>
            <h2 className="text-xl font-semibold mb-4">Items</h2>

            <table className="w-full border text-sm">
              <thead className="bg-gray-100">
                <tr>
                  <th className="border px-2 py-1 w-10 text-center">
                    #
                  </th>
                  <th className="border px-2 py-1 text-left">Item</th>
                  <th className="border px-2 py-1 w-24 text-right">
                    Qty
                  </th>
                  <th className="border px-2 py-1 w-32 text-right">
                    Price
                  </th>
                  <th className="border px-2 py-1 w-32 text-right">
                    Amount
                  </th>
                  <th className="border px-2 py-1 w-10 text-center"></th>
                </tr>
              </thead>
              <tbody>
                {formData.items.map((item, index) => {
                  const amount =
                    (Number(item.quantity) || 0) *
                    (Number(item.price) || 0);

                  return (
                    <tr key={index}>
                      <td className="border px-2 py-1 text-center">
                        {index + 1}
                      </td>

                      <td className="border px-2 py-1">
                        <input
                          type="text"
                          className="w-full border rounded px-2 py-1"
                          value={item.item}
                          onChange={(e) =>
                            handleItemChange(
                              index,
                              "item",
                              e.target.value
                            )
                          }
                        />
                      </td>

                      <td className="border px-2 py-1 text-right">
                        <input
                          type="number"
                          min="0"
                          className="w-full border rounded px-2 py-1 text-right"
                          value={item.quantity}
                          onChange={(e) =>
                            handleItemChange(
                              index,
                              "quantity",
                              e.target.value
                            )
                          }
                        />
                      </td>

                      <td className="border px-2 py-1 text-right">
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          className="w-full border rounded px-2 py-1 text-right"
                          value={item.price}
                          onChange={(e) =>
                            handleItemChange(
                              index,
                              "price",
                              e.target.value
                            )
                          }
                        />
                      </td>

                      <td className="border px-2 py-1 text-right">
                        {amount.toFixed(2)}
                      </td>

                      <td className="border px-2 py-1 text-center">
                        {formData.items.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              handleRemoveItem(index)
                            }
                            className="text-red-500 hover:text-red-700"
                          >
                            ✕
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            <button
              type="button"
              onClick={handleAddItem}
              className="mt-3 px-3 py-1 border rounded text-sm hover:bg-gray-50"
            >
              + Add Item
            </button>

            <div className="mt-4 text-right font-semibold">
              Total: RM {Number(formData.total || 0).toFixed(2)}
            </div>
          </div>
        );

      case "payment":
        return (
          <div>
            <h2 className="text-xl font-semibold mb-4">
              Payment & Delivery
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block">Payment Term</label>
                <input
                  type="text"
                  placeholder="30 Days"
                  className="border rounded p-2 w-full"
                  value={formData.term}
                  onChange={(e) =>
                    handleChange("term", e.target.value)
                  }
                />
              </div>
              <div>
                <label className="block">Delivery Date</label>
                <input
                  type="date"
                  className="border rounded p-2 w-full"
                  value={formData.deliveryDate}
                  onChange={(e) =>
                    handleChange("deliveryDate", e.target.value)
                  }
                />
              </div>
            </div>
          </div>
        );

      case "controls":
        return (
          <div>
            <h2 className="text-xl font-semibold mb-4">Controls</h2>
            <div className="grid grid-cols-2 gap-4 items-center mb-4">
              <label>Status</label>
              <select
                className="border p-2 rounded"
                value={formData.status}
                onChange={(e) =>
                  handleChange("status", e.target.value)
                }
              >
                <option>Draft</option>
                <option>Pending Approval</option>
                <option>Approved</option>
              </select>
            </div>

            <div className="flex justify-end">
              <button
                onClick={handleSave}
                className="px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700"
              >
                💾 {existingPO ? "Update PO" : "Save PO"}
              </button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">
        {existingPO ? "Edit Purchase Order 📦" : "New Purchase Order 📦"}
      </h1>

      {/* Step tabs (display only) */}
      <div className="flex justify-between mb-6">
        {tabs.map((t, i) => (
          <div
            key={t}
            className={`flex-1 text-center py-2 rounded ${
              i === activeStep ? "bg-blue-600 text-white" : "bg-gray-200"
            }`}
          >
            {t}
          </div>
        ))}
      </div>

      {renderStep()}

      {/* Step navigation */}
      <div className="mt-6 flex justify-between">
        {activeStep > 0 && (
          <button
            onClick={() => setActiveStep((s) => s - 1)}
            className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
          >
            ← Back
          </button>
        )}
        {activeStep < tabs.length - 1 && (
          <button
            onClick={() => setActiveStep((s) => s + 1)}
            className="ml-auto px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Next →
          </button>
        )}
      </div>
    </div>
  );
};

export default NewPurchaseOrder;
