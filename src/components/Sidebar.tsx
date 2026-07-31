"use client";
import {
  Home, Package, ShoppingCart, TrendingUp, DollarSign,
  BarChart2, AlertTriangle, CreditCard, Search, Banknote, X, Menu
} from "lucide-react";
import { useState } from "react";

interface SidebarProps {
  activePage: string;
  setActivePage: (page: string) => void;
}

const navItems = [
  { id: "dashboard", label: "الرئيسية", icon: Home },
  { id: "products", label: "المخزن والمنتجات", icon: Package },
  { id: "purchases", label: "فواتير الشراء", icon: ShoppingCart },
  { id: "sales", label: "فواتير البيع", icon: TrendingUp },
  { id: "expenses", label: "المصروفات", icon: DollarSign },
  { id: "cash-profits", label: "مكسب الكاش", icon: Banknote },
  { id: "debts", label: "قسم الديون", icon: CreditCard },
  { id: "inquiry", label: "استعلام", icon: Search },
  { id: "reports", label: "التقارير", icon: BarChart2 },
  { id: "store-balance", label: "المبلغ المتواجد", icon: AlertTriangle },
];

export default function Sidebar({ activePage, setActivePage }: SidebarProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Mobile menu button */}
      <button
        className="fixed top-4 right-4 z-50 md:hidden bg-amber-800 text-amber-200 p-2 rounded-lg"
        onClick={() => setOpen(!open)}
      >
        {open ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Overlay */}
      {open && (
        <div
          className="fixed inset-0 bg-black/60 z-40 md:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 right-0 h-full z-40 transition-transform duration-300 
          ${open ? "translate-x-0" : "translate-x-full"} 
          md:translate-x-0 md:static md:h-screen
          w-64 flex flex-col`}
        style={{ background: "#0f172a", borderLeft: "1px solid #1e293b" }}
      >
        {/* Logo */}
        <div className="p-5 border-b border-slate-800">
          <div className="text-center">
            <div
              className="text-xl font-bold mb-1"
              style={{
                background: "linear-gradient(135deg, #b8860b, #ffd700, #b8860b)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              إبـــن عثمــــان
            </div>
            <div className="text-xs text-slate-500">نظام إدارة المحل</div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 overflow-y-auto space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => { setActivePage(item.id); setOpen(false); }}
                className={`sidebar-item w-full text-right ${activePage === item.id ? "active" : ""}`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800">
          <div className="text-center text-xs text-slate-600">
            إبن عثمان © 2025
          </div>
        </div>
      </aside>
    </>
  );
}
