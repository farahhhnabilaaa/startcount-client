import { Routes, Route } from "react-router-dom";
import HomePage from "./components/HomePage";
import Login from "./components/Login";
import Signup from "./components/Signup";
import ForgotPassword from "./components/ForgotPassword";
import Dashboard from "./components/Dashboard";
import Invoice from "./components/Invoice";
import NewInvoice from "./components/NewInvoice";
import DeliveryOrder from "./components/DeliveryOrder";
import NewDeliveryOrder from "./components/NewDeliveryOrder";
import PurchaseOrder from "./components/PurchaseOrder";
import NewPurchaseOrder from "./components/NewPurchaseOrder";
import InviteUser from "./components/InviteUser";
import ProtectedRoute from "./components/ProtectedRoute";
import AcceptInvite from "./components/AcceptInvite";
import DeliveryOrderView from "./components/DeliveryOrderView";
import CompanySettings from "./components/CompanySetting";
import EditQuotation from "./components/EditQuotation";
import ResetPassword from "./components/ResetPassword";


import { PurchaseOrderProvider } from "./components/PurchaseOrderContext";
import { QuotationProvider } from "./components/QuotationContext";
import { DeliveryOrderProvider } from "./components/DeliveryOrderContext";
import { InvoiceProvider } from "./components/InvoiceContext";

import Quotation from "./components/Quotation";
import NewQuotation from "./components/NewQuotation";
import ViewQuotation from "./components/ViewQuotation";
import InvoiceView from "./components/InvoiceView";
import PurchaseOrderView from "./components/PurchaseOrderView";
import QuotationView from "./components/ViewQuotation";

function App() {
  return (
    <InvoiceProvider>
      <PurchaseOrderProvider>
        <QuotationProvider>
          <DeliveryOrderProvider>
            <Routes>
              {/* Public routes */}
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password/:token" element={<ResetPassword />} />
              <Route path="/accept-invite/:token" element={<AcceptInvite />} />
              <Route path="/invite/:token" element={<AcceptInvite />} />
              <Route path="/settings" element={<CompanySettings />} />

              {/* Protected routes */}
              <Route element={<ProtectedRoute />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/invite" element={<InviteUser />} />

                {/* Purchase Order */}
                <Route path="/purchase-order" element={<PurchaseOrder />} />
                <Route
                  path="/purchase-order/new"
                  element={<NewPurchaseOrder />}
                />
                <Route
                  path="/purchase-order/edit/:id"
                  element={<NewPurchaseOrder />}
                />
                <Route
                  path="/purchase-order/view/:id"
                  element={<PurchaseOrderView />}
                />

                {/* Invoice */}
                <Route path="/invoice" element={<Invoice />} />
                <Route path="/invoice/new" element={<NewInvoice />} />
                <Route path="/invoice/view/:id" element={<InvoiceView />} />
                <Route
                  path="/invoice/edit/:id"
                  element={<NewInvoice />}
                />

                {/* Delivery Order */}
                <Route path="/delivery-order" element={<DeliveryOrder />} />
                <Route
                  path="/delivery-order/new"
                  element={<NewDeliveryOrder />}
                />
                <Route
                  path="/delivery-order/edit/:id"
                  element={<NewDeliveryOrder />}
                />
                <Route
                  path="/delivery-order/view/:id"
                  element={<DeliveryOrderView />}
                />

                {/* Quotation */}
                <Route path="/quotation" element={<Quotation />} />
                <Route path="/quotation/new" element={<NewQuotation />} />
               
                <Route path="/quotation/view/:id" element={<QuotationView />} />
                <Route
                  path="/quotation/edit/:id"
                  element={<EditQuotation />}
                />
              </Route>
            </Routes>
          </DeliveryOrderProvider>
        </QuotationProvider>
      </PurchaseOrderProvider>
    </InvoiceProvider>
  );
}

export default App;
