import React from "react";
import { Link } from "react-router-dom@6";

const HomePage = () => {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Navbar */}
      <nav className="flex justify-between items-center p-6 bg-white shadow">
        <h1 className="text-2xl font-bold text-blue-600">StartCount</h1>
        <div className="space-x-6">
          <a href="#features" className="text-gray-700 hover:text-blue-600">
            Features
          </a>
          <a href="#about" className="text-gray-700 hover:text-blue-600">
            About
          </a>
          <a href="#contact" className="text-gray-700 hover:text-blue-600">
            Contact
          </a>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="flex flex-col items-center justify-center flex-1 bg-gray-50 text-center px-6">
        {/* Just a test heading for Tailwind */}
        <h1 className="text-6xl font-extrabold text-red-500 mb-4">
          TAILWIND TEST
        </h1>

        <h2 className="text-4xl md:text-6xl font-bold text-gray-800 mb-4">
          Manage Your Startup Finances Easily
        </h2>
        <p className="text-lg md:text-xl text-gray-600 mb-6 max-w-2xl">
          StartCount helps you handle purchase orders, invoices, and quotations
          — all in one place.
        </p>

        {/* Link to Dashboard */}
        <Link
          to="/dashboard"
          className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg shadow hover:bg-blue-700 transition"
        >
          Get Started
        </Link>
      </header>
    </div>
  );
};

export default HomePage;
