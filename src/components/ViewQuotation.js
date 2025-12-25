// src/components/QuotationView.js
import React, { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { useQuotations } from "./QuotationContext";

// Helpers: read user + token from localStorage
function getStoredUser() {
  try {
    return (
      JSON.parse(
        localStorage.getItem("startcount_user") ||
          localStorage.getItem("user") ||
          "{}"
      ) || {}
    );
  } catch {
    return {};
  }
}

function getToken() {
  return (
    localStorage.getItem("startcount_token") ||
    localStorage.getItem("token") ||
    ""
  );
}

// parse numbers safely (handles "9,222.00")
function toNumberSafe(v) {
  if (v === undefined || v === null) return 0;
  const cleaned = String(v).replace(/,/g, "").trim();
  const n = parseFloat(cleaned);
  return isNaN(n) ? 0 : n;
}

function formatRM(v) {
  return Number(v || 0).toLocaleString("en-MY", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

const QuotationView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { quotations, updateQuotation, fetchQuotations } = useQuotations();

  // if already loaded in context, use it first
  const [quotation, setQuotation] = useState(
    quotations.find((q) => q._id === id) || null
  );
  const [loading, setLoading] = useState(!quotation);
  const [company, setCompany] = useState(null);

  // who is logged in?
  const user = getStoredUser();
  const token = getToken();

  // ✅ robust admin check
  const isAdmin = String(user?.role || "").toLowerCase() === "admin";

  // debug (optional)
  // console.log("QuotationView user:", user, "isAdmin:", isAdmin, "token?", !!token);

  // Fetch quotation from backend if not in context
  useEffect(() => {
    const fetchOne = async () => {
      if (quotation) return;

      try {
        setLoading(true);
        const res = await axios.get(
          `http://localhost:5000/api/quotations/${id}`,
          { headers: token ? { Authorization: `Bearer ${token}` } : {} }
        );
        setQuotation(res.data);
      } catch (err) {
        console.error("Fetch quotation error:", err.response?.data || err);
      } finally {
        setLoading(false);
      }
    };

    fetchOne();
  }, [id, token, quotation]);

  // Fetch company info for “FROM” block
  useEffect(() => {
    const fetchCompany = async () => {
      try {
        const res = await axios.get("/api/company-settings");
        setCompany(res.data);
      } catch (err) {
        console.error("Company fetch error:", err.response?.data || err);
      }
    };
    fetchCompany();
  }, []);

  // ✅ compute totals (works for old data & new data)
  const totals = useMemo(() => {
    const items = quotation?.items || [];

    // Subtotal from items
    const subtotal = items.reduce((sum, it) => {
      const qty = toNumberSafe(it.quantity);
      const rate = toNumberSafe(it.rate);

      // amount might be saved or computed
      const amt =
        it.amount !== undefined && it.amount !== ""
          ? toNumberSafe(it.amount)
          : qty * rate;

      return sum + (isNaN(amt) ? 0 : amt);
    }, 0);

    // grand total may be stored as string with comma
    const grandTotal =
      quotation?.total !== undefined && quotation?.total !== null
        ? toNumberSafe(quotation.total)
        : subtotal;

    // Future fields (if you store SST explicitly)
    const hasSstPercent =
      quotation?.sstPercent !== undefined && quotation?.sstPercent !== null;
    const hasSstAmount =
      quotation?.sstAmount !== undefined && quotation?.sstAmount !== null;

    // Case A: new data: SST fields exist
    if (hasSstPercent || hasSstAmount) {
      const sstPercent = hasSstPercent ? toNumberSafe(quotation.sstPercent) : 0;
      const sstAmount = hasSstAmount
        ? toNumberSafe(quotation.sstAmount)
        : subtotal * (sstPercent / 100);

      return {
        subtotal,
        sstPercent,
        sstAmount,
        total: subtotal + sstAmount,
      };
    }

    // Case B: old data: total already includes SST, but SST fields not saved
    const sstAmount = Math.max(0, grandTotal - subtotal);
    const sstPercent = subtotal > 0 ? (sstAmount / subtotal) * 100 : 0;

    return {
      subtotal,
      sstPercent,
      sstAmount,
      total: grandTotal,
    };
  }, [quotation]);

  // ========== ADMIN ACTIONS ==========
  const handleApprove = async () => {
    if (!isAdmin) return alert("Only admin can approve quotations.");
    if (!token) return alert("Missing auth token. Please log in again.");

    const note =
      prompt("Optional approval note:", quotation?.approvalNote || "") || "";

    try {
      const res = await axios.put(
        `http://localhost:5000/api/quotations/${quotation._id}/approve`,
        { note },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setQuotation(res.data);
      updateQuotation?.(res.data);
      fetchQuotations?.();
      alert("Quotation approved.");
    } catch (err) {
      console.error("Approval error:", err.response?.data || err);
      alert(err.response?.data?.message || "Failed to approve quotation.");
    }
  };

  const handleReject = async () => {
    if (!isAdmin) return alert("Only admin can reject quotations.");
    if (!token) return alert("Missing auth token. Please log in again.");

    const note = prompt("Enter rejection note (required):");
    if (!note || note.trim() === "") return alert("Rejection note is required!");

    try {
      const res = await axios.put(
        `http://localhost:5000/api/quotations/${quotation._id}/reject`,
        { note },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setQuotation(res.data);
      updateQuotation?.(res.data);
      fetchQuotations?.();
      alert("Quotation rejected.");
    } catch (err) {
      console.error("Reject error:", err.response?.data || err);
      alert(err.response?.data?.message || "Failed to reject quotation.");
    }
  };

  // ========== RENDER ==========
  if (loading) return <div className="p-6">Loading...</div>;

  if (!quotation)
    return (
      <div className="p-6 text-center">
        <p>Quotation Not Found</p>
        <button
          onClick={() => navigate("/quotation")}
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded"
        >
          Back
        </button>
      </div>
    );

  return (
    <div className="p-6">
      {/* Top Bar (hidden on print) */}
      <div className="flex justify-between items-center mb-6 no-print">
        <button
          onClick={() => navigate("/quotation")}
          className="px-4 py-2 bg-gray-200 rounded"
        >
          ← Back
        </button>

        <h1 className="text-2xl font-bold text-blue-600">Quotation Details</h1>

        <div className="flex gap-3">
          {/* ✅ ADMIN ONLY BUTTONS */}
          {isAdmin && quotation.status !== "Approved" && (
            <>
              <button
                onClick={handleApprove}
                className="px-4 py-2 bg-green-600 text-white rounded"
              >
                Approve
              </button>
              <button
                onClick={handleReject}
                className="px-4 py-2 bg-red-600 text-white rounded"
              >
                Reject
              </button>
            </>
          )}

          <button
            onClick={() => window.print()}
            className="px-4 py-2 bg-blue-600 text-white rounded"
          >
            Print / PDF
          </button>
        </div>
      </div>

      {/* ===== PRINT AREA START ===== */}
      <div className="bg-white p-8 rounded shadow max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-right text-xs text-gray-500">
          {new Date().toLocaleString()}
        </div>

        <h1 className="text-xl font-bold text-center tracking-widest mb-6">
          QUOTATION
        </h1>

        {/* FROM / TO */}
        <div className="flex justify-between mb-6 text-sm">
          <div>
            <p className="font-semibold">FROM</p>
            <p>{company?.companyName}</p>
            <p>{company?.addressLine1}</p>
            <p>{company?.addressLine2}</p>
          </div>
          <div className="text-right">
            <p className="font-semibold">TO</p>
            <p>{quotation.customer}</p>
            <p className="whitespace-pre-line">{quotation.shippingAddress}</p>
          </div>
        </div>

        {/* Metadata */}
        <div className="border-t pt-4 text-sm">
          <div className="flex justify-between mb-2">
            <span>
              <strong>Quotation No:</strong> {quotation.quotationNo}
            </span>
            <span>
              <strong>Date:</strong> {quotation.date}
            </span>
            <span>
              <strong>Status:</strong> {quotation.status}
            </span>
          </div>

          {/* Show approval / rejection note */}
          {quotation.approvalNote && (
            <p
              className={`text-xs mt-1 ${
                quotation.status === "Rejected"
                  ? "text-red-600"
                  : "text-green-700"
              }`}
            >
              {quotation.status === "Rejected"
                ? "Rejection Note: "
                : "Approval Note: "}
              {quotation.approvalNote}
            </p>
          )}
        </div>

        {/* ITEMS */}
        <div className="mt-6">
          <table className="w-full border text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="border px-2 py-1">#</th>
                <th className="border px-2 py-1">Description</th>
                <th className="border px-2 py-1">Qty</th>
                <th className="border px-2 py-1">Rate</th>
                <th className="border px-2 py-1">Amount</th>
              </tr>
            </thead>
            <tbody>
              {(quotation.items || []).map((item, index) => (
                <tr key={index}>
                  <td className="border px-2 py-1">{index + 1}</td>
                  <td className="border px-2 py-1">{item.description}</td>
                  <td className="border px-2 py-1">{item.quantity}</td>
                  <td className="border px-2 py-1">
                    RM {formatRM(toNumberSafe(item.rate))}
                  </td>
                  <td className="border px-2 py-1">
                    RM {formatRM(toNumberSafe(item.amount))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* ✅ TOTALS (Subtotal / SST / Grand Total) */}
        <div className="mt-6 flex justify-end">
          <div className="w-full max-w-sm space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Subtotal</span>
              <span className="font-semibold">
                RM {formatRM(totals.subtotal)}
              </span>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-600">
                SST ({(totals.sstPercent || 0).toFixed(2)}%)
              </span>
              <span className="font-semibold">
                RM {formatRM(totals.sstAmount)}
              </span>
            </div>

            <div className="flex justify-between text-base pt-2 border-t">
              <span className="font-bold">Grand Total</span>
              <span className="font-bold">RM {formatRM(totals.total)}</span>
            </div>
          </div>
        </div>
      </div>
      {/* ===== PRINT AREA END ===== */}
    </div>
  );
};

export default QuotationView;
