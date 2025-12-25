// components/invoice/AddPayment.jsx
import React, { useState } from "react";

export default function AddPayment({ invoiceId }) {
  const [payment, setPayment] = useState({ amount: "", method: "", date: "" });

  const handleSave = () => {
    // Update invoice in storage here
    alert(`Payment of RM${payment.amount} added for invoice ${invoiceId}`);
  };

  return (
    <div>
      <h3 className="text-lg font-semibold mb-4">Add Payment</h3>
      <div className="grid gap-3">
        <input
          type="number"
          placeholder="Amount"
          value={payment.amount}
          onChange={e => setPayment({ ...payment, amount: e.target.value })}
          className="border p-2 rounded"
        />
        <input
          type="text"
          placeholder="Payment Method"
          value={payment.method}
          onChange={e => setPayment({ ...payment, method: e.target.value })}
          className="border p-2 rounded"
        />
        <input
          type="date"
          value={payment.date}
          onChange={e => setPayment({ ...payment, date: e.target.value })}
          className="border p-2 rounded"
        />
        <button
          onClick={handleSave}
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          Save Payment
        </button>
      </div>
    </div>
  );
}
