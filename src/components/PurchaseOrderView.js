// src/components/PurchaseOrderView.js
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { usePurchaseOrders } from "./PurchaseOrderContext";

// helpers
function getToken() {
  return (
    localStorage.getItem("startcount_token") ||
    localStorage.getItem("token") ||
    ""
  );
}

const PurchaseOrderView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { purchaseOrders } = usePurchaseOrders();

  // try from context first
  const [po, setPo] = useState(
    purchaseOrders.find((p) => p._id === id) || null
  );
  const [loading, setLoading] = useState(!po);

  // company settings
  const [company, setCompany] = useState(null);
  const [companyLoading, setCompanyLoading] = useState(true);

  // ==========================
  // Fetch PO if not in context
  // ==========================
  useEffect(() => {
    const fetchOne = async () => {
      if (po) return;

      try {
        setLoading(true);
        const token = getToken();
        const config = token
          ? { headers: { Authorization: `Bearer ${token}` } }
          : {};

        const res = await axios.get(
          `http://localhost:5000/api/purchase-orders/${id}`,
          config
        );
        setPo(res.data);
      } catch (err) {
        console.error("Failed to load purchase order:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchOne();
  }, [id, po]);

  // ==========================
  // Fetch latest company settings
  // ==========================
  useEffect(() => {
    const fetchCompany = async () => {
      try {
        setCompanyLoading(true);

        const token = getToken();
        const config = token
          ? { headers: { Authorization: `Bearer ${token}` } }
          : {};

        const res = await axios.get(
          "http://localhost:5000/api/company-settings",
          config
        );

        const list = Array.isArray(res.data) ? res.data : [];
        const latest =
          list.length > 0
            ? list.reduce((a, b) =>
                new Date(a.updatedAt || a.createdAt) >
                new Date(b.updatedAt || b.createdAt)
                  ? a
                  : b
              )
            : null;

        setCompany(latest);
      } catch (err) {
        console.error("Failed to load company settings (PO view):", err);
      } finally {
        setCompanyLoading(false);
      }
    };

    fetchCompany();
  }, []);

  // ==========================
  // Loading / not found
  // ==========================
  if (loading) {
    return <div className="p-6">Loading purchase order...</div>;
  }

  if (!po) {
    return (
      <div className="p-6 text-center text-gray-500">
        <h2 className="text-lg font-semibold mb-4">
          Purchase Order Not Found
        </h2>
        <button
          onClick={() => navigate("/purchase-order")}
          className="mt-2 px-4 py-2 bg-blue-600 text-white rounded"
        >
          Back
        </button>
      </div>
    );
  }

  // ==========================
  // Display helpers
  // ==========================
  const totalAmount =
    po.total != null ? Number(po.total).toFixed(2) : "0.00";

  const companyName = company?.companyName || "StartCount Sdn. Bhd.";
  const companyAddr1 = company?.addressLine1 || "Company Address Line 1";
  const companyAddr2 = company?.addressLine2 || "Company Address Line 2";
  const companyPhone = company?.phone || "012-345 6789";
  const companyWebsite = company?.website || "";

  const items = po.items || [];

  return (
    <div className="p-6">
      {/* Top bar – hidden when printing */}
      <div className="flex justify-between items-center mb-6 no-print">
        <button
          onClick={() => navigate("/purchase-order")}
          className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
        >
          ← Back
        </button>

        <h1 className="text-2xl font-bold text-blue-600">
          Purchase Order Details
        </h1>

        <div className="flex gap-3">
          <button
            onClick={() => navigate(`/purchase-order/edit/${po._id}`)}
            className="px-4 py-2 bg-yellow-500 text-white rounded hover:bg-yellow-600"
          >
            Edit
          </button>

          <button
            onClick={() => window.print()}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Print / Download PDF
          </button>
        </div>
      </div>

      {/* PRINT LAYOUT – similar style as QuotationView */}
      <div className="print-area bg-white p-8 rounded shadow max-w-4xl mx-auto">
        {/* Header date/time */}
        <div className="text-xs text-right text-gray-500 mb-4">
          {new Date().toLocaleString()}
        </div>

        {/* Title */}
        <h1 className="text-xl font-bold text-center tracking-[0.2em] mb-8">
          PURCHASE ORDER
        </h1>

        {/* FROM / TO */}
        <div className="flex justify-between mb-8 text-sm">
          {/* FROM – company */}
          <div className="w-1/2 pr-8">
            <p className="font-semibold tracking-wide mb-1">FROM</p>
            <p>{companyName}</p>
            <p>{companyAddr1}</p>
            <p>{companyAddr2}</p>
            {companyPhone && <p>Phone: {companyPhone}</p>}
            {companyWebsite && <p>{companyWebsite}</p>}
            {companyLoading && (
              <p className="text-xs text-gray-400 mt-1">
                Loading company info...
              </p>
            )}
          </div>

          {/* TO – supplier */}
          <div className="w-1/2 text-right">
            <p className="font-semibold tracking-wide mb-1">TO (Supplier)</p>
            <p>{po.supplier || "-"}</p>
            <p className="whitespace-pre-line text-sm text-gray-700">
              {po.supplierAddress || ""}
            </p>
          </div>
        </div>

        {/* Meta row */}
        <div className="border-t border-gray-400 pt-4 mt-2 text-sm">
          <div className="flex justify-between mb-2">
            <span>
              <span className="font-semibold">PO Number:</span>{" "}
              {po.poNumber || "-"}
            </span>
            <span>
              <span className="font-semibold">Date:</span>{" "}
              {po.date || "-"}
            </span>
            <span>
              <span className="font-semibold">Payment Term:</span>{" "}
              {po.term || po.paymentTerm || "-"}
            </span>
            <span>
              <span className="font-semibold">Status:</span>{" "}
              {po.status || "Pending"}
            </span>
          </div>

          {po.deliveryDate && (
            <div className="mt-1">
              <span className="font-semibold">Delivery Date:</span>{" "}
              {po.deliveryDate}
            </div>
          )}
        </div>

        {/* Description */}
        <div className="mt-6 text-sm">
          <p className="font-semibold mb-1">Description</p>
          <p className="text-gray-800">{po.description || "-"}</p>
        </div>

        {/* Items table */}
        <div className="mt-8 text-sm">
          <p className="font-semibold mb-2">Items</p>

          {items.length > 0 ? (
            <table className="w-full border text-sm">
              <thead className="bg-gray-100">
                <tr>
                  <th className="border px-2 py-1 w-10 text-center">#</th>
                  <th className="border px-2 py-1 text-left">Item</th>
                  <th className="border px-2 py-1 w-20 text-right">Qty</th>
                  <th className="border px-2 py-1 w-24 text-right">Price</th>
                  <th className="border px-2 py-1 w-28 text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, idx) => (
                  <tr key={idx}>
                    <td className="border px-2 py-1 text-center">
                      {idx + 1}
                    </td>
                    <td className="border px-2 py-1">
                      {item.item || item.description || "-"}
                    </td>
                    <td className="border px-2 py-1 text-right">
                      {item.quantity ?? 0}
                    </td>
                    <td className="border px-2 py-1 text-right">
                      {Number(item.price ?? 0).toLocaleString("en-MY", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </td>
                    <td className="border px-2 py-1 text-right">
                      {Number(
                        item.amount ??
                          (Number(item.quantity) || 0) *
                            (Number(item.price) || 0)
                      ).toLocaleString("en-MY", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="text-gray-500 text-sm">
              No items found in this purchase order.
            </p>
          )}
        </div>

        {/* Total */}
        <div className="mt-8 flex justify-end text-sm">
          <p className="font-semibold">
            Total:{" "}
            <span className="font-bold">RM {totalAmount}</span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default PurchaseOrderView;
