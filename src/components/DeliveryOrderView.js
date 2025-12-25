// src/components/DeliveryOrderView.js
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { useDeliveryOrders } from "./DeliveryOrderContext";

const DeliveryOrderView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { deliveryOrders } = useDeliveryOrders();

  const [order, setOrder] = useState(
    deliveryOrders.find((o) => o._id === id) || null
  );
  const [loading, setLoading] = useState(!order);

  // 🔹 Company settings (from Settings page)
  const [company, setCompany] = useState(null);

  // Fetch this DO (if not already in context)
  useEffect(() => {
    const fetchOne = async () => {
      if (order) return;
      try {
        setLoading(true);
        const res = await axios.get(`/api/delivery-orders/${id}`);
        setOrder(res.data);
      } catch (err) {
        console.error("Failed to load delivery order:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchOne();
  }, [id, order]);

  // Fetch company settings (single global record)
  useEffect(() => {
    const fetchCompany = async () => {
      try {
        // ✅ Use SAME relative URL as Settings page
        const res = await axios.get("/api/company-settings");
        setCompany(res.data);
        console.log("Loaded company settings in DO view:", res.data);
      } catch (err) {
        console.error("Failed to load company settings in DO view:", err);
      }
    };

    fetchCompany();
  }, []);

  if (loading) {
    return <div className="p-6">Loading...</div>;
  }

  if (!order) {
    return (
      <div className="p-6 text-center text-gray-500">
        <h2>Delivery Order Not Found</h2>
        <button
          onClick={() => navigate("/delivery-order")}
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded"
        >
          Back
        </button>
      </div>
    );
  }

  const totalQty = order.items?.reduce((sum, i) => sum + i.quantity, 0) || 0;
  const itemCount = order.items?.length || 0;
  const extraRows = Math.max(0, 5 - itemCount); // blank rows to keep table nice

  return (
    <div className="p-6">
      {/* Top buttons – hidden when printing */}
      <div className="flex justify-between mb-6 no-print">
        <h1 className="text-2xl font-bold text-blue-600">
          Delivery Order View
        </h1>
        <div className="space-x-2">
          <button
            onClick={() => window.print()}
            className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
          >
            🖨 Print / Save PDF
          </button>
          <button
            onClick={() => navigate(`/delivery-order/edit/${order._id}`)}
            className="px-4 py-2 bg-yellow-500 text-white rounded hover:bg-yellow-600"
          >
            Edit
          </button>
          <button
            onClick={() => navigate("/delivery-order")}
            className="px-4 py-2 bg-gray-300 rounded"
          >
            Back
          </button>
        </div>
      </div>

      {/* PRINT LAYOUT */}
      <div className="print-area bg-white p-8 rounded shadow max-w-4xl mx-auto">
        {/* Header date */}
        <div className="text-xs text-right text-gray-500 mb-4">
          {new Date().toLocaleString()}
        </div>

        {/* Title */}
        <h1 className="text-xl font-bold text-center tracking-[0.2em] mb-8">
          DELIVERY ORDER
        </h1>

        {/* Seller / Buyer */}
        <div className="flex justify-between mb-8 text-sm">
          {/* 🔹 SELLER from Company Settings */}
          <div className="w-1/2 pr-8">
            <p className="font-semibold tracking-wide mb-1">SELLER</p>
            <p>{company?.companyName || "StartCount Sdn. Bhd."}</p>
            <p>{company?.addressLine1 || "Company Address Line 1"}</p>
            {company?.addressLine2 && <p>{company.addressLine2}</p>}
            {company?.phone && <p>Phone: {company.phone}</p>}
            {company?.email && <p>Email: {company.email}</p>}
            {company?.website && <p>{company.website}</p>}
          </div>

          {/* BUYER */}
          <div className="w-1/2 text-right">
            <p className="font-semibold tracking-wide mb-1">BUYER</p>
            <p>{order.customer || "-"}</p>
            <p className="whitespace-pre-line text-sm text-gray-700">
              {order.customerAddress || ""}
            </p>
          </div>
        </div>

        {/* DO info row */}
        <div className="border-t border-gray-400 pt-4 mt-2 text-sm">
          <div className="flex justify-between mb-2">
            <span>
              <span className="font-semibold">DO No:</span> {order.doNo}
            </span>
            <span>
              <span className="font-semibold">Date:</span> {order.date}
            </span>
            <span>
              <span className="font-semibold">Reference:</span>{" "}
              {order.reference || "-"}
            </span>
            <span>
              <span className="font-semibold">Status:</span>{" "}
              {order.status || "Pending"}
            </span>
          </div>
        </div>

        {/* Items */}
        <h2 className="mt-6 mb-2 font-semibold text-sm">ITEMS</h2>

        <table className="w-full border border-gray-400 border-collapse text-sm">
          <thead>
            <tr className="bg-gray-100">
              <th className="border border-gray-400 px-2 py-1 w-12 text-left">
                No.
              </th>
              <th className="border border-gray-400 px-2 py-1 text-left">
                Description
              </th>
              <th className="border border-gray-400 px-2 py-1 w-24 text-right">
                Qty
              </th>
            </tr>
          </thead>
          <tbody>
            {/* all real items */}
            {order.items?.map((item, index) => (
              <tr key={index}>
                <td className="border border-gray-300 px-2 py-1">
                  {index + 1}
                </td>
                <td className="border border-gray-300 px-2 py-1">
                  {item.item}
                </td>
                <td className="border border-gray-300 px-2 py-1 text-right">
                  {item.quantity}
                </td>
              </tr>
            ))}

            {/* optional empty rows to keep table neat */}
            {Array.from({ length: extraRows }).map((_, i) => (
              <tr key={`empty-${i}`}>
                <td className="border border-gray-200 px-2 py-3">&nbsp;</td>
                <td className="border border-gray-200 px-2 py-3">&nbsp;</td>
                <td className="border border-gray-200 px-2 py-3">&nbsp;</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Totals / footer */}
        <div className="flex justify-end mt-4 text-sm">
          <p className="font-semibold">
            Total Qty:&nbsp;
            <span className="font-bold">{totalQty}</span>
          </p>
        </div>

        <div className="mt-8 text-xs text-gray-500">
          <p className="font-semibold mb-1">TERMS &amp; CONDITIONS</p>
          <p>
            Goods delivered are not returnable unless otherwise agreed. Please
            check items upon delivery.
          </p>
        </div>
      </div>
    </div>
  );
};

export default DeliveryOrderView;
