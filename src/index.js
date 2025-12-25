import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import App from "./App";
import reportWebVitals from "./reportWebVitals";
import { InvoiceProvider } from "./components/InvoiceContext"; // 👈 import
import "./index.css";

const root = ReactDOM.createRoot(document.getElementById("root"));

root.render(
  <React.StrictMode>
    <BrowserRouter>
      <InvoiceProvider>   {/* 👈 wrap App with provider */}
        <App />
      </InvoiceProvider>
    </BrowserRouter>
  </React.StrictMode>
);

reportWebVitals();