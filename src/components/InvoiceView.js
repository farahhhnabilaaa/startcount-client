import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

const InvoiceView = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [invoice, setInvoice] = useState(null);
  const [company, setCompany] = useState(null);

  // Load Invoice
  useEffect(() => {
    const fetchInvoice = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/invoices/${id}`);
        setInvoice(res.data);
      } catch (err) {
        console.error("Error fetching invoice:", err);
      }
    };
    fetchInvoice();
  }, [id]);

  // Load Company Settings
  useEffect(() => {
    const fetchCompany = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/company-settings");
        setCompany(res.data);
      } catch (err) {
        console.error("Failed to load company settings for invoice:", err);
      }
    };
    fetchCompany();
  }, []);

  if (!invoice || !company) {
    return <p className="text-center mt-5">Loading invoice...</p>;
  }

  // Prettier formatting
  const formatMoney = (v) =>
    Number(v || 0).toLocaleString("en-MY", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  return (
    <div className="p-10 bg-gray-50 min-h-screen">
      <div className="bg-white p-10 shadow rounded-lg max-w-4xl mx-auto">

        {/* Header + Print */}
        <div className="flex justify-between items-center mb-6 no-print">
          <button
            onClick={() => navigate("/invoice")}
            className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
          >
            ← Back
          </button>

          <button
            onClick={() => window.print()}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Print / Download PDF
          </button>
        </div>

        {/* Timestamp */}
        <div className="text-xs text-right text-gray-400 mb-4">
          {new Date().toLocaleString()}
        </div>

        {/* Title */}
        <h1 className="text-xl font-bold text-center tracking-widest mb-8">
          INVOICE
        </h1>

        {/* FROM & TO */}
        <div className="flex justify-between mb-8 text-sm">
          {/* FROM */}
          <div className="w-1/2 pr-8">
            <p className="font-semibold mb-1">FROM</p>
            <p>{company.companyName}</p>
            <p>{company.addressLine1}</p>
            {company.addressLine2 && <p>{company.addressLine2}</p>}
            {company.phone && <p>Phone: {company.phone}</p>}
            {company.email && <p>Email: {company.email}</p>}
            {company.website && <p>{company.website}</p>}
          </div>

          {/* TO */}
          <div className="w-1/2 text-right">
            <p className="font-semibold mb-1">TO</p>
            <p>{invoice.customer}</p>
            <p className="whitespace-pre-line text-gray-700 text-sm">
              {invoice.shippingAddress}
            </p>
          </div>
        </div>

        {/* Invoice Meta */}
        <div className="border-t border-gray-400 pt-4 mt-2 text-sm">
          <div className="flex justify-between mb-2">
            <span>
              <span className="font-semibold">Invoice No:</span>{" "}
              {invoice.invoiceNo}
            </span>
            <span>
              <span className="font-semibold">Date:</span> {invoice.date}
            </span>
            <span>
              <span className="font-semibold">Status:</span>{" "}
              {invoice.status || "Pending Approval"}
            </span>
          </div>
        </div>

        {/* Billing + Shipping */}
        <div className="mt-6 grid grid-cols-2 gap-6 text-sm">
          <div>
            <p className="font-semibold mb-1">Billing Address</p>
            <p>{invoice.billingAddress}</p>
          </div>
          <div className="text-right">
            <p className="font-semibold mb-1">Shipping Address</p>
            <p>{invoice.shippingAddress}</p>
          </div>
        </div>

        {/* Description */}
        <div className="mt-6 text-sm">
          <p className="font-semibold mb-1">Description</p>
          <p>{invoice.description || "-"}</p>
        </div>

        {/* Items */}
        <div className="mt-8 text-sm">
          <p className="font-semibold mb-2">Items</p>

          <table className="w-full border text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="border px-2 py-1 text-left">Item</th>
                <th className="border px-2 py-1 w-20 text-right">Qty</th>
                <th className="border px-2 py-1 w-24 text-right">Price</th>
                <th className="border px-2 py-1 w-28 text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {invoice.items?.map((it, idx) => (
                <tr key={idx}>
                  <td className="border px-2 py-1">{it.item}</td>
                  <td className="border px-2 py-1 text-right">
                    {it.quantity}
                  </td>
                  <td className="border px-2 py-1 text-right">
                    RM {formatMoney(it.price)}
                  </td>
                  <td className="border px-2 py-1 text-right">
                    RM {formatMoney(it.quantity * it.price)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Total */}
        <div className="mt-8 flex justify-end text-sm">
          <p className="font-semibold">
            Total:{" "}
            <span className="font-bold">RM {formatMoney(invoice.total)}</span>
          </p>
        </div>

      </div>
    </div>
  );
};

export default InvoiceView;
