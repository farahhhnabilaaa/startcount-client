// src/components/InvoiceContext.js
import React, { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";

const InvoiceContext = createContext();

export const InvoiceProvider = ({ children }) => {
  const [invoices, setInvoices] = useState([]);

  const fetchInvoices = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/invoices");
      setInvoices(res.data);
    } catch (err) {
      console.error("Failed to fetch invoices:", err);
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, []);

  const addInvoice = (invoice) => {
    setInvoices((prev) => [...prev, invoice]);
  };

  const updateInvoice = (id, updated) => {
    setInvoices((prev) =>
      prev.map((inv) => (inv._id === id ? updated : inv))
    );
  };

  // 🔹 NEW: remove from local state after delete
  const removeInvoice = (id) => {
    setInvoices((prev) => prev.filter((inv) => inv._id !== id));
  };

  return (
    <InvoiceContext.Provider
      value={{ invoices, addInvoice, updateInvoice, removeInvoice }}
    >
      {children}
    </InvoiceContext.Provider>
  );
};

export const useInvoices = () => useContext(InvoiceContext);
