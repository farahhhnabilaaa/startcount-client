import React from "react";
import { Link } from "react-router-dom";

const Sidebar = () => {
  return (
    <div className="no-print w-64 bg-blue-900 text-white p-6 min-h-screen flex flex-col fixed inset-y-0">
      {/* Top: logo + main links */}
      <div>
        <h2 className="text-2xl font-bold mb-6">StartCount</h2>
        <nav className="space-y-4">
          <Link to="/dashboard" className="block hover:text-blue-300">
            Dashboard
          </Link>
          <Link to="/quotation" className="block hover:text-blue-300">
            Quotation
          </Link>
          <Link to="/invoice" className="block hover:text-blue-300">
            Invoice
          </Link>
          <Link to="/purchase-order" className="block hover:text-blue-300">
            Purchase Order
          </Link>
          <Link to="/delivery-order" className="block hover:text-blue-300">
            Delivery Order
          </Link>
        </nav>
      </div>

      {/* Bottom: Settings */}
      <div className="mt-auto pt-6 border-t border-blue-700">
        <Link
          to="/settings"
          className="block hover:text-blue-300 font-medium flex items-center gap-2"
        >
          <span>⚙</span>
          <span>Settings</span>
        </Link>
      </div>
    </div>
  );
};

export default Sidebar;
