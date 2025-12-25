// client/src/components/NewInvoice.js
import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useInvoices } from "./InvoiceContext";
import axios from "axios";

const NewInvoice = () => {
  const { invoices, addInvoice, updateInvoice } = useInvoices();
  const navigate = useNavigate();
  const { id } = useParams(); // detect edit mode

  // If editing: find invoice by _id
  const existingInvoice =
    id !== undefined ? invoices.find((inv) => inv._id === id) : null;

  const tabs = ["billing", "general", "items", "payment", "controls"];
  const [activeStep, setActiveStep] = useState(0);

  const [formData, setFormData] = useState(
    existingInvoice || {
      paymentMode: "",
      customer: "",
      billingAddress: "",
      shippingAddress: "",
      invoiceNo: "",
      date: "",
      description: "",
      items: [{ item: "", quantity: 1, price: 0 }],
      term: "",
      dueDate: "",
      status: "Draft",
      quickShare: false,
    }
  );

  // Load invoice data when editing
  useEffect(() => {
    if (existingInvoice) {
      setFormData(existingInvoice);
    }
  }, [existingInvoice]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  // 🔍 OCR upload handler
  const handleOcrUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formDataUpload = new FormData();
    formDataUpload.append("file", file);

    try {
      const res = await axios.post(
        "http://localhost:5000/api/ocr",
        formDataUpload,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );

      const text = res.data.text || "";

      // For now, fill description with OCR text
      setFormData((prev) => ({
        ...prev,
        description: text || prev.description,
      }));

      alert("OCR successful! Description updated from uploaded file.");
    } catch (err) {
      console.error("❌ OCR error:", err);
      alert("Failed to run OCR on uploaded file");
    } finally {
      // allow same file to be chosen again
      e.target.value = "";
    }
  };

  // 🔥 SAVE TO DATABASE (POST OR PUT)
  const handleSave = async () => {
    const total = formData.items.reduce(
      (sum, i) => sum + i.quantity * i.price,
      0
    );

    const invoiceData = { ...formData, total };

    try {
      if (existingInvoice) {
        // UPDATE
        const res = await axios.put(
          `http://localhost:5000/api/invoices/${id}`,
          invoiceData
        );
        updateInvoice(id, res.data); // update context
        alert("Invoice updated in database!");
      } else {
        // CREATE NEW
        const res = await axios.post(
          "http://localhost:5000/api/invoices",
          invoiceData
        );
        addInvoice(res.data); // update context
        alert("Invoice saved to database!");
      }

      navigate("/invoice");
    } catch (err) {
      console.error("❌ Invoice save error:", err);
      alert("Failed to save invoice to database");
    }
  };

  // Render steps
  const renderStep = () => {
    switch (tabs[activeStep]) {
      case "billing":
        return (
          <div>
            <h2 className="text-xl font-semibold mb-4">Billing & Shipping</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block">Payment Mode</label>
                <select
                  className="border rounded p-2 w-full"
                  value={formData.paymentMode}
                  onChange={(e) => handleChange("paymentMode", e.target.value)}
                >
                  <option value="">Select</option>
                  <option>Credit Sales</option>
                  <option>Cash Sales</option>
                </select>
              </div>

              <div>
                <label className="block">Customer</label>
                <input
                  type="text"
                  className="border rounded p-2 w-full"
                  value={formData.customer}
                  onChange={(e) => handleChange("customer", e.target.value)}
                />
              </div>

              <div>
                <label className="block">Billing Address</label>
                <textarea
                  className="border rounded p-2 w-full"
                  value={formData.billingAddress}
                  onChange={(e) =>
                    handleChange("billingAddress", e.target.value)
                  }
                />
              </div>

              <div>
                <label className="block">Shipping Address</label>
                <textarea
                  className="border rounded p-2 w-full"
                  value={formData.shippingAddress}
                  onChange={(e) =>
                    handleChange("shippingAddress", e.target.value)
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
                <label className="block">Invoice No.</label>
                <input
                  type="text"
                  placeholder="INV/[MM].[YY]/001"
                  className="border rounded p-2 w-full"
                  value={formData.invoiceNo}
                  onChange={(e) => handleChange("invoiceNo", e.target.value)}
                />
              </div>

              <div>
                <label className="block">Date</label>
                <input
                  type="date"
                  className="border rounded p-2 w-full"
                  value={formData.date}
                  onChange={(e) => handleChange("date", e.target.value)}
                />
              </div>

              <div>
                <label className="block">Description</label>
                <input
                  type="text"
                  className="border rounded p-2 w-full"
                  value={formData.description}
                  onChange={(e) =>
                    handleChange("description", e.target.value)
                  }
                />

                {/* 📎 OCR upload */}
                <div className="mt-3">
                  <label className="block text-sm font-medium mb-1">
                    Upload Invoice / Receipt (OCR)
                  </label>
                  <input
                    type="file"
                    accept="image/*,application/pdf"
                    onChange={handleOcrUpload}
                    className="block w-full text-sm text-gray-700"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Upload an image or PDF to auto-fill description using OCR.
                  </p>
                </div>
              </div>
            </div>
          </div>
        );

      case "items":
        return (
          <div>
            <h2 className="text-xl font-semibold mb-4">Items</h2>
            <table className="w-full border">
              <thead>
                <tr className="bg-gray-100">
                  <th className="p-2 border">Item</th>
                  <th className="p-2 border">Qty</th>
                  <th className="p-2 border">Price</th>
                </tr>
              </thead>
              <tbody>
                {formData.items.map((item, index) => (
                  <tr key={index}>
                    <td className="border p-2">
                      <input
                        type="text"
                        className="w-full"
                        value={item.item}
                        onChange={(e) => {
                          const newItems = [...formData.items];
                          newItems[index].item = e.target.value;
                          setFormData((prev) => ({
                            ...prev,
                            items: newItems,
                          }));
                        }}
                      />
                    </td>
                    <td className="border p-2">
                      <input
                        type="number"
                        className="w-full"
                        value={item.quantity}
                        onChange={(e) => {
                          const newItems = [...formData.items];
                          newItems[index].quantity = +e.target.value;
                          setFormData((prev) => ({
                            ...prev,
                            items: newItems,
                          }));
                        }}
                      />
                    </td>
                    <td className="border p-2">
                      <input
                        type="number"
                        className="w-full"
                        value={item.price}
                        onChange={(e) => {
                          const newItems = [...formData.items];
                          newItems[index].price = +e.target.value;
                          setFormData((prev) => ({
                            ...prev,
                            items: newItems,
                          }));
                        }}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );

      case "payment":
        return (
          <div>
            <h2 className="text-xl font-semibold mb-4">Payment Terms</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block">Term</label>
                <input
                  type="text"
                  placeholder="30 Days"
                  className="border rounded p-2 w-full"
                  value={formData.term}
                  onChange={(e) => handleChange("term", e.target.value)}
                />
              </div>

              <div>
                <label className="block">Due Date</label>
                <input
                  type="date"
                  className="border rounded p-2 w-full"
                  value={formData.dueDate}
                  onChange={(e) => handleChange("dueDate", e.target.value)}
                />
              </div>
            </div>
          </div>
        );

      case "controls":
        return (
          <div>
            <h2 className="text-xl font-semibold mb-4">Controls</h2>

            <div className="grid grid-cols-2 items-center gap-4 mb-6">
              <label className="font-medium">Status</label>
              <div className="flex border rounded overflow-hidden">
                {["Draft", "Pending Approval", "Ready"].map((status) => (
                  <button
                    key={status}
                    onClick={() => handleChange("status", status)}
                    className={`flex-1 py-2 ${
                      formData.status === status
                        ? "bg-blue-600 text-white"
                        : "bg-white hover:bg-gray-100"
                    } border-r last:border-r-0`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center mb-6">
              <input
                type="checkbox"
                checked={formData.quickShare}
                onChange={(e) => handleChange("quickShare", e.target.checked)}
                className="mr-2"
              />
              <label>QuickShare via Email</label>
            </div>

            <div className="flex justify-end">
              <button
                onClick={handleSave}
                className="px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700"
              >
                💾 {existingInvoice ? "Update Invoice" : "Save Invoice"}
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
        {existingInvoice ? "Edit Invoice 🧾" : "New Invoice 🧾"}
      </h1>

      {/* Step Tabs */}
      <div className="flex justify-between mb-6">
        {tabs.map((t, i) => (
          <div
            key={t}
            className={`flex-1 text-center py-2 rounded ${
              i === activeStep ? "bg-blue-600 text-white" : "bg-gray-200"
            }`}
          >
            {t === "billing" && "Billing & Shipping"}
            {t === "general" && "General Info"}
            {t === "items" && "Items"}
            {t === "payment" && "Payment Terms"}
            {t === "controls" && "Controls"}
          </div>
        ))}
      </div>

      {renderStep()}

      {/* Navigation */}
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

export default NewInvoice;
