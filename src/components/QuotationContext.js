// src/components/QuotationContext.js
import React, { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";

const QuotationContext = createContext(null);

export const useQuotations = () => useContext(QuotationContext);

// 🔐 Helper to read token from localStorage
function getToken() {
  return (
    localStorage.getItem("startcount_token") ||
    localStorage.getItem("token") ||
    ""
  );
}

export const QuotationProvider = ({ children }) => {
  const [quotations, setQuotations] = useState([]);
  const [loading, setLoading] = useState(false);

  // 🔹 Fetch quotations from API (with Authorization header)
  const fetchQuotations = async () => {
    try {
      setLoading(true);

      const token = getToken();
      const config = token
        ? { headers: { Authorization: `Bearer ${token}` } }
        : {};

      const res = await axios.get(
        "http://localhost:5000/api/quotations",
        config
      );

      setQuotations(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error(
        "Failed to load quotations:",
        err.response?.data || err.message || err
      );
      setQuotations([]); // show empty list on error
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuotations();
  }, []);

  // helpers for local state updates
  const addQuotation = (q) => {
    setQuotations((prev) => [q, ...prev]);
  };

  const updateQuotation = (updated) => {
    setQuotations((prev) =>
      prev.map((q) => (q._id === updated._id ? updated : q))
    );
  };

  const removeQuotation = (id) => {
    setQuotations((prev) => prev.filter((q) => q._id !== id));
  };

  return (
    <QuotationContext.Provider
      value={{
        quotations,
        loading,
        addQuotation,
        updateQuotation,
        removeQuotation,
        fetchQuotations,
      }}
    >
      {children}
    </QuotationContext.Provider>
  );
};
