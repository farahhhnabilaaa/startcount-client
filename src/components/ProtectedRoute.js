import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import Layout from "./Layout";
import SessionTimeout from "./SessionTimeout"; // ✅ import

const ProtectedRoute = () => {
  const location = useLocation();
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  // Optional: only admin can access invite
  if (location.pathname === "/invite" && currentUser.role !== "admin") {
    alert("Access denied — Admins only.");
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <>
      <SessionTimeout timeout={15 * 60 * 1000} /> {/* ✅ 10s for test */}
      <Layout>
        <Outlet />
      </Layout>
    </>
  );
};

export default ProtectedRoute;
