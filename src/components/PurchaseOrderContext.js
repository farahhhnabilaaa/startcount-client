// src/components/PurchaseOrderContext.js
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import axios from "axios";

const PurchaseOrderContext = createContext();

export const PurchaseOrderProvider = ({ children }) => {
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [loading, setLoading] = useState(false);

  // 🔄 Load from backend on first render
  useEffect(() => {
    const fetchPOs = async () => {
      try {
        setLoading(true);
        const res = await axios.get(
          "http://localhost:5000/api/purchase-orders"
        );
        setPurchaseOrders(res.data || []);
      } catch (err) {
        console.error("Fetch PO error:", err.response?.data || err);
        setPurchaseOrders([]);
      } finally {
        setLoading(false);
      }
    };

    fetchPOs();
  }, []);

  const addPurchaseOrder = (po) => {
    setPurchaseOrders((prev) => [po, ...prev]);
  };

  const updatePurchaseOrder = (idOrPO, updatedPO) => {
    // allow both: updatePurchaseOrder(id, po) OR updatePurchaseOrder(po)
    const id = typeof idOrPO === "string" ? idOrPO : idOrPO._id;
    const newPO = typeof idOrPO === "string" ? updatedPO : idOrPO;

    setPurchaseOrders((prev) =>
      prev.map((p) => (p._id === id ? newPO : p))
    );
  };

  const removePurchaseOrder = (id) => {
    setPurchaseOrders((prev) => prev.filter((p) => p._id !== id));
  };

  return (
    <PurchaseOrderContext.Provider
      value={{
        purchaseOrders,
        addPurchaseOrder,
        updatePurchaseOrder,
        removePurchaseOrder,
        loading,
      }}
    >
      {children}
    </PurchaseOrderContext.Provider>
  );
};

export const usePurchaseOrders = () => useContext(PurchaseOrderContext);
