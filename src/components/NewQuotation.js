// src/components/NewQuotation.js
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuotations } from "./QuotationContext";
import axios from "axios";

// helper to turn OCR date into input[type=date] format
function normalizeDateForInput(dateStr) {
  if (!dateStr) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr; // already OK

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

// calculate subtotal from items (sum of item.amount or qty*rate)
function calcSubtotal(items) {
  return (items || []).reduce((sum, it) => {
    const qty = Number(it.quantity) || 0;
    const rate = Number(it.rate) || 0;

    // prefer explicit amount if present; else compute
    const amt =
      it.amount !== undefined && it.amount !== ""
        ? Number(it.amount)
        : qty * rate;

    return sum + (isNaN(amt) ? 0 : amt);
  }, 0);
}

function calcSstAmount(subtotal, sstPercent) {
  const p = Number(sstPercent) || 0;
  return subtotal * (p / 100);
}

function formatRM(v) {
  return Number(v || 0).toLocaleString("en-MY", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

// token helper (your project stores token in either key)
function getToken() {
  return (
    localStorage.getItem("startcount_token") ||
    localStorage.getItem("token") ||
    ""
  );
}

const NewQuotation = () => {
  const navigate = useNavigate();
  const { addQuotation } = useQuotations();

  const [activeTab, setActiveTab] = useState("Billing");
  const [formData, setFormData] = useState({
    quotationNo: "",
    date: "", // yyyy-mm-dd
    customer: "",
    paymentMode: "",
    billingAddress: "",
    shippingAddress: "",
    description: "", // AI summary / manual
    rawText: "", // full OCR text (hidden)
    items: [], // { description, quantity, rate, amount }

    // ✅ SST fields
    sstPercent: 0,
    subtotal: 0,
    sstAmount: 0,
    total: 0,

    status: "Draft",
  });

  const handleChange = (e) => {
    const { name, value, type } = e.target;

    // if status/payment/customer/etc.
    setFormData((prev) => ({
      ...prev,
      [name]: type === "number" ? Number(value) : value,
    }));
  };

  /* ───────────────── OCR upload ───────────────── */
  const handleOcrUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formDataUpload = new FormData();
    formDataUpload.append("file", file);

    try {
      const res = await axios.post(
        "http://localhost:5000/api/ocr",
        formDataUpload,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      const { text, extracted, summary } = res.data;

      const normalizedDate = normalizeDateForInput(extracted?.date || "");

      // items from OCR (if any)
      const itemsFromOcr = extracted?.items || [];

      const newDescription =
        formData.description && formData.description.trim().length > 0
          ? formData.description
          : summary || "Imported from OCR";

      const subtotal =
        itemsFromOcr.length > 0 ? calcSubtotal(itemsFromOcr) : formData.subtotal;

      const sstAmount = calcSstAmount(subtotal, formData.sstPercent || 0);
      const total = subtotal + sstAmount;

      setFormData((prev) => ({
        ...prev,
        rawText: text || prev.rawText,
        description: newDescription,
        quotationNo: extracted?.quotationNo || prev.quotationNo,
        date: normalizedDate || prev.date,
        customer: extracted?.customer || prev.customer,
        billingAddress: extracted?.billingAddress || prev.billingAddress,
        shippingAddress: extracted?.shippingAddress || prev.shippingAddress,
        items: itemsFromOcr.length > 0 ? itemsFromOcr : prev.items,
        subtotal,
        sstAmount,
        total,
      }));

      alert("OCR successful! AI summary and fields auto-filled.");
    } catch (err) {
      console.error("❌ OCR error:", err.response?.data || err.message || err);
      alert(
        `Failed to run OCR on uploaded file.\n${
          err.response?.data?.message || ""
        }`
      );
    } finally {
      e.target.value = "";
    }
  };

  /* ───────────────── Manual items editing ───────────────── */
  const recalcTotals = (items, sstPercent) => {
    const subtotal = calcSubtotal(items);
    const sstAmount = calcSstAmount(subtotal, sstPercent);
    const total = subtotal + sstAmount;
    return { subtotal, sstAmount, total };
  };

  const addItemRow = () => {
    setFormData((prev) => {
      const items = [
        ...prev.items,
        { description: "", quantity: 1, rate: 0, amount: 0 },
      ];
      const t = recalcTotals(items, prev.sstPercent);
      return { ...prev, items, ...t };
    });
  };

  const removeItemRow = (index) => {
    setFormData((prev) => {
      const items = prev.items.filter((_, i) => i !== index);
      const t = recalcTotals(items, prev.sstPercent);
      return { ...prev, items, ...t };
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

      // Auto compute amount from qty × rate
      if (field === "quantity" || field === "rate") {
        const q = Number(item.quantity) || 0;
        const r = Number(item.rate) || 0;
        item.amount = q * r;
      }

      items[index] = item;

      const t = recalcTotals(items, prev.sstPercent);
      return { ...prev, items, ...t };
    });
  };

  const handleSstPercentChange = (val) => {
    setFormData((prev) => {
      const p = val === "" ? "" : Number(val);
      const t = recalcTotals(prev.items, p);
      return { ...prev, sstPercent: p, ...t };
    });
  };

  /* ───────────────── Submit ───────────────── */
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.date) {
      alert("Please fill in Date before saving.");
      return;
    }

    const token = getToken();
    if (!token) {
      alert("Session expired or not logged in. Please sign in again.");
      return;
    }

    try {
      // ✅ always recalc on submit (avoid mismatch)
      const { subtotal, sstAmount, total } = recalcTotals(
        formData.items || [],
        formData.sstPercent || 0
      );

      const payload = {
        ...formData,
        subtotal,
        sstAmount,
        total,
      };

      const res = await axios.post(
        "http://localhost:5000/api/quotations",
        payload,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      addQuotation(res.data);
      alert("Quotation saved to database!");
      navigate("/quotation");
    } catch (err) {
      console.error("❌ Quotation save error:", err.response?.data || err);
      alert(
        `Failed to save quotation to database.\n${
          err.response?.data?.message || ""
        }`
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

  const subtotal = Number(formData.subtotal || 0);
  const sstAmount = Number(formData.sstAmount || 0);
  const grandTotal = Number(formData.total || 0);

  return (
    <div className="p-6 max-w-4xl mx-auto bg-white rounded-lg shadow">
      <h1 className="text-2xl font-bold mb-6 text-blue-600">
        New Quotation 🧾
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
            type="button"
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
                <label className="block text-sm font-medium mb-1">Customer</label>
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
                />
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
                />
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
                  placeholder="QTN-001 (server will auto-generate if you ignore)"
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
                Short Description (AI-generated or manual)
              </label>
              <input
                type="text"
                name="description"
                value={formData.description}
                onChange={handleChange}
                className="w-full border rounded p-2"
                placeholder="Will be auto-filled from OCR, but you can edit"
              />

              {/* OCR upload (optional) */}
              <div className="mt-4">
                <label className="block text-sm font-medium mb-1">
                  Upload Quotation / Document (OCR)
                </label>
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={handleOcrUpload}
                  className="block w-full text-sm text-gray-700"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Upload an image or PDF (optional). The system will read it and
                  generate a smart summary.
                </p>
              </div>

              {formData.rawText && (
                <details className="mt-4 bg-gray-50 border rounded p-2 max-h-40 overflow-auto text-xs text-gray-700">
                  <summary className="cursor-pointer font-medium">
                    View full OCR text
                  </summary>
                  <pre className="whitespace-pre-wrap mt-2">
                    {formData.rawText}
                  </pre>
                </details>
              )}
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
                  </button>{" "}
                  or use OCR on the previous tab to auto-fill.
                </p>
              </div>
            ) : (
              <>
                <table className="w-full border mb-4 text-sm">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="border px-2 py-1 w-10">#</th>
                      <th className="border px-2 py-1 text-left">Description</th>
                      <th className="border px-2 py-1 text-right w-20">Qty</th>
                      <th className="border px-2 py-1 text-right w-28">Rate</th>
                      <th className="border px-2 py-1 text-right w-32">
                        Amount
                      </th>
                      <th className="border px-2 py-1 w-16" />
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
                            value={item.description || ""}
                            onChange={(e) =>
                              handleItemChange(idx, "description", e.target.value)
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
                            value={item.rate ?? 0}
                            onChange={(e) =>
                              handleItemChange(idx, "rate", e.target.value)
                            }
                            className="w-full border rounded px-1 py-0.5 text-right"
                          />
                        </td>

                        <td className="border px-2 py-1 text-right">
                          {formatRM(
                            item.amount ??
                              (Number(item.quantity) || 0) * (Number(item.rate) || 0)
                          )}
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

                {/* ✅ SST + Totals */}
                <div className="mt-6 flex justify-end">
                  <div className="w-full max-w-sm space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Subtotal</span>
                      <span className="font-semibold">RM {formatRM(subtotal)}</span>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">SST (%)</span>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={formData.sstPercent ?? 0}
                        onChange={(e) => handleSstPercentChange(e.target.value)}
                        className="w-24 border rounded px-2 py-1 text-right"
                      />
                    </div>

                    <div className="flex justify-between">
                      <span className="text-gray-600">SST Amount</span>
                      <span className="font-semibold">RM {formatRM(sstAmount)}</span>
                    </div>

                    <div className="flex justify-between text-base pt-2 border-t">
                      <span className="font-bold">Grand Total</span>
                      <span className="font-bold">RM {formatRM(grandTotal)}</span>
                    </div>
                  </div>
                </div>
              </>
            )}

            {formData.items.length === 0 && (
              <div className="mt-6 flex justify-end">
                <div className="w-full max-w-sm space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Subtotal</span>
                    <span className="font-semibold">RM {formatRM(subtotal)}</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">SST (%)</span>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={formData.sstPercent ?? 0}
                      onChange={(e) => handleSstPercentChange(e.target.value)}
                      className="w-24 border rounded px-2 py-1 text-right"
                    />
                  </div>

                  <div className="flex justify-between">
                    <span className="text-gray-600">SST Amount</span>
                    <span className="font-semibold">RM {formatRM(sstAmount)}</span>
                  </div>

                  <div className="flex justify-between text-base pt-2 border-t">
                    <span className="font-bold">Grand Total</span>
                    <span className="font-bold">RM {formatRM(grandTotal)}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Payment Terms */}
        {activeTab === "Payment" && (
          <div>
            <h2 className="text-lg font-semibold mb-4">Payment Terms</h2>
            <p className="text-gray-500 text-sm">
              You can specify payment deadlines, deposits, or methods here.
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

            <p className="text-xs text-gray-500 mt-4">
              *Totals will be saved as: Subtotal + SST = Grand Total.
            </p>
          </div>
        )}

        {/* Navigation buttons */}
        <div className="mt-6 flex justify-end">
          {activeTab === "Controls" ? (
            <button
              type="submit"
              className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Save Quotation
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

export default NewQuotation;
