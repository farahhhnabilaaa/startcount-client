import React, { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";

const DeliveryOrderContext = createContext();

export const DeliveryOrderProvider = ({ children }) => {
  const [deliveryOrders, setDeliveryOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const API_BASE = "http://localhost:5000/api/delivery-orders";

  // 🔄 Load all DO from backend when app starts
  const fetchDeliveryOrders = async () => {
    try {
      setLoading(true);
      const res = await axios.get(API_BASE);
      setDeliveryOrders(res.data || []);
      setError("");
    } catch (err) {
      console.error("Fetch DO error:", err.response?.data || err);
      setError("Failed to load delivery orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeliveryOrders();
  }, []);

  // ✅ CREATE
  const addDeliveryOrder = async (orderData) => {
    const res = await axios.post(API_BASE, orderData);
    setDeliveryOrders((prev) => [...prev, res.data]);
    return res.data;
  };

  // ✅ UPDATE
  const updateDeliveryOrder = async (id, updatedData) => {
    const res = await axios.put(`${API_BASE}/${id}`, updatedData);
    setDeliveryOrders((prev) =>
      prev.map((o) => (o._id === id ? res.data : o))
    );
    return res.data;
  };

  // ✅ DELETE
  const deleteDeliveryOrder = async (id) => {
    await axios.delete(`${API_BASE}/${id}`);
    setDeliveryOrders((prev) => prev.filter((o) => o._id !== id));
  };

  return (
    <DeliveryOrderContext.Provider
      value={{
        deliveryOrders,
        loading,
        error,
        addDeliveryOrder,
        updateDeliveryOrder,
        deleteDeliveryOrder,
        fetchDeliveryOrders,
      }}
    >
      {children}
    </DeliveryOrderContext.Provider>
  );
};

export const useDeliveryOrders = () => useContext(DeliveryOrderContext);
