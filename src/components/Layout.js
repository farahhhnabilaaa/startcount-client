// Layout.js
import React from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

const Layout = () => {
  return (
    <div className="bg-gray-100 min-h-screen">
      {/* Fixed sidebar on the left (already has no-print class inside Sidebar) */}
      <Sidebar />

      {/* Right side: shifted to the right by sidebar width */}
      <div className="ml-64 flex flex-col min-h-screen">
        {/* Topbar (hide when printing) */}
        <div className="no-print">
          <Topbar />
        </div>

        <main className="p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
