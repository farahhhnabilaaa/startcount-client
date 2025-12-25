// src/components/EditQuotation.js
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { useQuotations } from "./QuotationContext";

// ---------- helpers ----------
function getToken() {
  return (
    localStorage.getItem("startcount_token") ||
    localStorage.getItem("token") ||
    ""
  );
}

function normalizeDateForInput(dateStr) {
  if (!dateStr) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr;

  const parsed = Date.parse(dateStr);
  if (!isNaN(parsed)) {
    const d = new Date(parsed);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  }
  return "";
}

function calcTotal(items = []) {
  return items.reduce((sum, it) => {
    const amt =
      it.amount !== undefined && it.amount !== ""
        ? Number(it.amount)
        : (Number(it.quantity) || 0) * (Number(it.rate) || 0);
    return sum + (isNaN(amt) ? 0 : amt);
  }, 0);
}

const EditQuotation = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { updateQuotation } = useQuotations();

  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("Billing");
  const [formData, setFormData] = useState({
    quotationNo: "",
    date: "",
    customer: "",
    paymentMode: "",
    billingAddress: "",
    shippingAddress: "",
    description: "",
    rawText: "",
    items: [],
    total: 0,
    status: "Draft",
  });

  // ---------- fetch existing quotation ----------
  useEffect(() => {
    const fetchQuotation = async () => {
      try {
        setLoading(true);
        const token = getToken();
        const res = await axios.get(
          `http://localhost:5000/api/quotations/${id}`,
          token
            ? { headers: { Authorization: `Bearer ${token}` } }
            : undefined
        );

        const q = res.data || {};
        setFormData({
          quotationNo: q.quotationNo || "",
          date: normalizeDateForInput(q.date || ""),
          customer: q.customer || "",
          paymentMode: q.paymentMode || "",
          billingAddress: q.billingAddress || "",
          shippingAddress: q.shippingAddress || "",
          description: q.description || "",
          rawText: q.rawText || "",
          items: Array.isArray(q.items) ? q.items : [],
          total: q.total || 0,
          status: q.status || "Draft",
        });
      } catch (err) {
        console.error("Failed to load quotation:", err.response?.data || err);
        alert("Failed to load quotation data.");
        navigate("/quotation");
      } finally {
        setLoading(false);
      }
    };

    fetchQuotation();
  }, [id, navigate]);

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "number" ? +value : value,
    }));
  };

  // ---------- items editing ----------
  const addItemRow = () => {
    setFormData((prev) => {
      const items = [
        ...prev.items,
        { description: "", quantity: 1, rate: 0, amount: 0 },
      ];
      return { ...prev, items, total: calcTotal(items) };
    });
  };

  const removeItemRow = (index) => {
    setFormData((prev) => {
      const items = prev.items.filter((_, i) => i !== index);
      return { ...prev, items, total: calcTotal(items) };
    });
  };

  const handleItemChange = (index, field, value) => {
    setFormData((prev) => {
      const items = [...prev.items];
      const item = { ...items[index] };

      if (field === "quantity" || field === "rate" || field === "amount") {
        item[field] = value === "" ? "" : Number(value);
      } else {
        item[field] = value;
      }

      if (field === "quantity" || field === "rate") {
        const q = Number(item.quantity) || 0;
        const r = Number(item.rate) || 0;
        item.amount = q * r;
      }

      items[index] = item;
      const newTotal = calcTotal(items);
      return { ...prev, items, total: newTotal };
    });
  };

  // ---------- submit update ----------
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.quotationNo || !formData.date) {
      alert("Please fill in Quotation No and Date before saving.");
      return;
    }

    try {
      const token = getToken();
      if (!token) {
        alert("No token found. Please log in again.");
        return;
      }

      const payload = {
        ...formData,
        total: calcTotal(formData.items || []),
      };

      const res = await axios.put(
        `http://localhost:5000/api/quotations/${id}`,
        payload,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      updateQuotation(res.data);
      alert("Quotation updated!");
      navigate("/quotation");
    } catch (err) {
      console.error("Update quotation error:", err.response?.data || err);
      alert(
        err.response?.data?.message ||
          "Failed to update quotation. Please try again."
      );
    }
  };

  const tabs = [
    { id: "Billing", label: "Billing & Shipping" },
    { id: "General", label: "General Info" },
    { id: "Items", label: "Items" },
    { id: "Payment", label: "Payment Terms" },
    { id: "Controls", label: "Controls" },
  ];

  if (loading) {
    return <div className="p-6">Loading quotation...</div>;
  }

  return (
    <div className="p-6 max-w-4xl mx-auto bg-white rounded-lg shadow">
      <h1 className="text-2xl font-bold mb-6 text-blue-600">
        Edit Quotation 🧾
      </h1>

      {/* Tabs */}
      <div className="flex mb-6 border-b">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-6 py-2 font-semibold border-b-2 transition-colors duration-200 ${
              activeTab === tab.id
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-gray-500 hover:text-blue-500"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit}>
        {/* Billing & Shipping */}
        {activeTab === "Billing" && (
          <div>
            <h2 className="text-lg font-semibold mb-4">Billing & Shipping</h2>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  Payment Mode
                </label>
                <select
                  name="paymentMode"
                  value={formData.paymentMode}
                  onChange={handleChange}
                  className="w-full border rounded p-2"
                >
                  <option value="">Select</option>
                  <option value="Cash">Cash</option>
                  <option value="Online Banking">Online Banking</option>
                  <option value="Credit Card">Credit Card</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Customer
                </label>
                <input
                  type="text"
                  name="customer"
                  value={formData.customer}
                  onChange={handleChange}
                  className="w-full border rounded p-2"
                  placeholder="Customer name"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mt-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  Billing Address
                </label>
                <textarea
                  name="billingAddress"
                  value={formData.billingAddress}
                  onChange={handleChange}
                  className="w-full border rounded p-2"
                  rows="3"
                ></textarea>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Shipping Address
                </label>
                <textarea
                  name="shippingAddress"
                  value={formData.shippingAddress}
                  onChange={handleChange}
                  className="w-full border rounded p-2"
                  rows="3"
                ></textarea>
              </div>
            </div>
          </div>
        )}

        {/* General Info */}
        {activeTab === "General" && (
          <div>
            <h2 className="text-lg font-semibold mb-4">General Information</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  Quotation No
                </label>
                <input
                  type="text"
                  name="quotationNo"
                  value={formData.quotationNo}
                  onChange={handleChange}
                  className="w-full border rounded p-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Date</label>
                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  className="w-full border rounded p-2"
                />
              </div>
            </div>

            <div className="mt-4">
              <label className="block text-sm font-medium mb-1">
                Short Description
              </label>
              <input
                type="text"
                name="description"
                value={formData.description}
                onChange={handleChange}
                className="w-full border rounded p-2"
                placeholder="Short description for this quotation"
              />
            </div>
          </div>
        )}

        {/* Items */}
        {activeTab === "Items" && (
          <div>
            <h2 className="text-lg font-semibold mb-4">Quotation Items</h2>

            {formData.items.length === 0 ? (
              <div className="text-sm text-gray-600 space-y-3">
                <p>
                  No items yet. You can{" "}
                  <button
                    type="button"
                    onClick={addItemRow}
                    className="text-blue-600 underline"
                  >
                    add items manually
                  </button>
                  .
                </p>
              </div>
            ) : (
              <>
                <table className="w-full border mb-4 text-sm">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="border px-2 py-1 w-10">#</th>
                      <th className="border px-2 py-1 text-left">
                        Description
                      </th>
                      <th className="border px-2 py-1 text-right w-20">
                        Qty
                      </th>
                      <th className="border px-2 py-1 text-right w-28">
                        Rate
                      </th>
                      <th className="border px-2 py-1 text-right w-32">
                        Amount
                      </th>
                      <th className="border px-2 py-1 w-16"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {formData.items.map((item, idx) => (
                      <tr key={idx}>
                        <td className="border px-2 py-1 text-center">
                          {idx + 1}
                        </td>
                        <td className="border px-2 py-1">
                          <input
                            type="text"
                            value={item.description || item.item || ""}
                            onChange={(e) =>
                              handleItemChange(
                                idx,
                                "description",
                                e.target.value
                              )
                            }
                            className="w-full border rounded px-1 py-0.5"
                          />
                        </td>
                        <td className="border px-2 py-1 text-right">
                          <input
                            type="number"
                            min="0"
                            value={item.quantity ?? 0}
                            onChange={(e) =>
                              handleItemChange(idx, "quantity", e.target.value)
                            }
                            className="w-full border rounded px-1 py-0.5 text-right"
                          />
                        </td>
                        <td className="border px-2 py-1 text-right">
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={item.rate ?? item.price ?? 0}
                            onChange={(e) =>
                              handleItemChange(idx, "rate", e.target.value)
                            }
                            className="w-full border rounded px-1 py-0.5 text-right"
                          />
                        </td>
                        <td className="border px-2 py-1 text-right">
                          {Number(
                            item.amount ??
                              (Number(item.quantity) || 0) *
                                (Number(item.rate ?? item.price) || 0)
                          ).toLocaleString("en-MY", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </td>
                        <td className="border px-2 py-1 text-center">
                          <button
                            type="button"
                            onClick={() => removeItemRow(idx)}
                            className="text-xs text-red-600 hover:underline"
                          >
                            ✕
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <button
                  type="button"
                  onClick={addItemRow}
                  className="px-3 py-1 text-sm bg-gray-100 border rounded hover:bg-gray-200"
                >
                  + Add Item
                </button>

                <div className="mt-4 text-right font-semibold">
                  Total:&nbsp;
                  RM{" "}
                  {Number(formData.total || 0).toLocaleString("en-MY", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </div>
              </>
            )}
          </div>
        )}

        {/* Payment Terms */}
        {activeTab === "Payment" && (
          <div>
            <h2 className="text-lg font-semibold mb-4">Payment Terms</h2>
            <p className="text-gray-500 text-sm">
              (Optional) You can write your payment terms here in the future.
            </p>
          </div>
        )}

        {/* Controls */}
        {activeTab === "Controls" && (
          <div>
            <h2 className="text-lg font-semibold mb-4">Controls</h2>
            <div className="flex flex-col space-y-3">
              <label className="flex items-center space-x-2">
                <input
                  type="radio"
                  name="status"
                  value="Draft"
                  checked={formData.status === "Draft"}
                  onChange={handleChange}
                />
                <span>Save as Draft</span>
              </label>
              <label className="flex items-center space-x-2">
                <input
                  type="radio"
                  name="status"
                  value="Ready"
                  checked={formData.status === "Ready"}
                  onChange={handleChange}
                />
                <span>Mark as Ready</span>
              </label>
            </div>
          </div>
        )}

        {/* buttons */}
        <div className="mt-6 flex justify-end">
          {activeTab === "Controls" ? (
            <button
              type="submit"
              className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Save Changes
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                const tabsOrder = tabs.map((t) => t.id);
                const currentIndex = tabsOrder.indexOf(activeTab);
                const nextId = tabsOrder[currentIndex + 1];
                if (nextId) setActiveTab(nextId);
              }}
              className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Next →
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default EditQuotation;
