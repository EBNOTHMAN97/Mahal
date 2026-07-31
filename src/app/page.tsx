"use client";
import { useState } from "react";
import Sidebar from "@/components/Sidebar";
import Dashboard from "@/components/Dashboard";
import ProductsPage from "@/components/ProductsPage";
import PurchasesPage from "@/components/PurchasesPage";
import SalesPage from "@/components/SalesPage";
import ExpensesPage from "@/components/ExpensesPage";
import CashProfitsPage from "@/components/CashProfitsPage";
import DebtsPage from "@/components/DebtsPage";
import InquiryPage from "@/components/InquiryPage";
import ReportsPage from "@/components/ReportsPage";
import StoreBalancePage from "@/components/StoreBalancePage";

export default function Home() {
  const [activePage, setActivePage] = useState("dashboard");
  const [showSaleForm, setShowSaleForm] = useState(false);
  const [showCashModal, setShowCashModal] = useState(false);

  const renderPage = () => {
    switch (activePage) {
      case "dashboard":
        return (
          <Dashboard
            setActivePage={setActivePage}
            onAddSale={() => { setActivePage("sales"); setShowSaleForm(true); }}
            onAddCashProfit={() => { setActivePage("cash-profits"); setShowCashModal(true); }}
          />
        );
      case "products":
        return <ProductsPage />;
      case "purchases":
        return <PurchasesPage />;
      case "sales":
        return (
          <SalesPage
            showFormInit={showSaleForm}
            onFormClosed={() => setShowSaleForm(false)}
          />
        );
      case "expenses":
        return <ExpensesPage />;
      case "cash-profits":
        return (
          <CashProfitsPage
            showModalInit={showCashModal}
            onModalClosed={() => setShowCashModal(false)}
          />
        );
      case "debts":
        return <DebtsPage />;
      case "inquiry":
        return <InquiryPage />;
      case "reports":
        return <ReportsPage />;
      case "store-balance":
        return <StoreBalancePage />;
      default:
        return <Dashboard setActivePage={setActivePage} onAddSale={() => {}} onAddCashProfit={() => {}} />;
    }
  };

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: "#0f172a" }}>
      <Sidebar activePage={activePage} setActivePage={(page) => {
        if (page !== "sales") setShowSaleForm(false);
        if (page !== "cash-profits") setShowCashModal(false);
        setActivePage(page);
      }} />
      <main className="flex-1 overflow-y-auto p-5 md:p-6">
        {renderPage()}
      </main>
    </div>
  );
}
