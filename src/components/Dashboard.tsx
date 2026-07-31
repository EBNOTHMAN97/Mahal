"use client";
import { useEffect, useState } from "react";
import {
  Package, TrendingUp, DollarSign, AlertTriangle,
  Plus, Banknote, ShoppingCart, CreditCard
} from "lucide-react";
import toast from "react-hot-toast";

interface DashboardProps {
  setActivePage: (page: string) => void;
  onAddSale: () => void;
  onAddCashProfit: () => void;
}

export default function Dashboard({ setActivePage, onAddSale, onAddCashProfit }: DashboardProps) {
  const [stats, setStats] = useState<any>(null);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const today = new Date().toISOString();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [daily, products] = await Promise.all([
          fetch(`/api/reports?type=daily&date=${today}`).then(r => r.json()),
          fetch("/api/products").then(r => r.json()),
        ]);
        setStats(daily);
        const low = products.filter((p: any) => parseFloat(p.quantity) <= parseFloat(p.minQuantity));
        setAlerts(low);
      } catch {
        toast.error("خطأ في تحميل البيانات");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const fmt = (n: number) => n?.toLocaleString("ar-EG", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || "0.00";

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-amber-400 text-lg">جاري التحميل...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6 fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">لوحة التحكم</h1>
          <p className="text-slate-400 text-sm mt-1">
            {new Date().toLocaleDateString("ar-EG", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
          </p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-4">
        <button
          onClick={onAddSale}
          className="card-dark p-5 flex items-center gap-3 hover:border-amber-600 transition-all cursor-pointer group"
        >
          <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-amber-900/40 group-hover:bg-amber-800/60 transition-all">
            <TrendingUp size={22} className="text-amber-400" />
          </div>
          <div className="text-right">
            <div className="text-white font-bold text-sm">إضافة فاتورة بيع</div>
            <div className="text-slate-400 text-xs">سريع</div>
          </div>
        </button>
        <button
          onClick={onAddCashProfit}
          className="card-dark p-5 flex items-center gap-3 hover:border-green-600 transition-all cursor-pointer group"
        >
          <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-green-900/40 group-hover:bg-green-800/60 transition-all">
            <Banknote size={22} className="text-green-400" />
          </div>
          <div className="text-right">
            <div className="text-white font-bold text-sm">إضافة مكسب كاش</div>
            <div className="text-slate-400 text-xs">سريع</div>
          </div>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="stat-card">
          <div className="flex items-center justify-between mb-3">
            <TrendingUp size={20} className="text-amber-400" />
            <span className="badge-warning">اليوم</span>
          </div>
          <div className="text-2xl font-bold text-white">{fmt(stats?.totalSales || 0)}</div>
          <div className="text-slate-400 text-sm mt-1">إجمالي المبيعات</div>
        </div>
        <div className="stat-card">
          <div className="flex items-center justify-between mb-3">
            <Banknote size={20} className="text-green-400" />
            <span className="badge-success">اليوم</span>
          </div>
          <div className="text-2xl font-bold text-green-400">{fmt(stats?.netProfit || 0)}</div>
          <div className="text-slate-400 text-sm mt-1">صافي الربح</div>
        </div>
        <div className="stat-card">
          <div className="flex items-center justify-between mb-3">
            <DollarSign size={20} className="text-red-400" />
            <span className="badge-danger">اليوم</span>
          </div>
          <div className="text-2xl font-bold text-red-400">{fmt(stats?.totalExpenses || 0)}</div>
          <div className="text-slate-400 text-sm mt-1">المصروفات</div>
        </div>
        <div className="stat-card">
          <div className="flex items-center justify-between mb-3">
            <ShoppingCart size={20} className="text-blue-400" />
            <span className="badge-blue">اليوم</span>
          </div>
          <div className="text-2xl font-bold text-blue-400">{fmt(stats?.totalPurchases || 0)}</div>
          <div className="text-slate-400 text-sm mt-1">المشتريات</div>
        </div>
      </div>

      {/* More Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="stat-card">
          <div className="text-slate-400 text-sm mb-2">ربح الكاش اليوم</div>
          <div className="text-xl font-bold text-amber-400">{fmt(stats?.totalCashProfit || 0)}</div>
        </div>
        <div className="stat-card">
          <div className="text-slate-400 text-sm mb-2">عدد فواتير البيع</div>
          <div className="text-xl font-bold text-white">{stats?.salesCount || 0}</div>
        </div>
      </div>

      {/* Low Stock Alerts */}
      {alerts.length > 0 && (
        <div className="card-dark p-5" style={{ borderColor: "#92400e" }}>
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle size={18} className="text-amber-400 alert-pulse" />
            <h3 className="text-amber-400 font-bold">تحذيرات المخزن ({alerts.length})</h3>
          </div>
          <div className="space-y-2">
            {alerts.map((p: any) => (
              <div
                key={p.id}
                className="flex items-center justify-between bg-amber-900/20 rounded-lg p-3"
              >
                <div>
                  <span className="text-white font-medium">{p.name}</span>
                  <span className="text-slate-400 text-xs mr-2">({p.unit})</span>
                </div>
                <div className="text-right">
                  <div className="text-amber-400 font-bold">{parseFloat(p.quantity).toLocaleString()}</div>
                  <div className="text-slate-500 text-xs">الحد الأدنى: {parseFloat(p.minQuantity).toLocaleString()}</div>
                </div>
              </div>
            ))}
          </div>
          <button
            className="btn-primary mt-4 w-full"
            onClick={() => setActivePage("products")}
          >
            عرض المخزن
          </button>
        </div>
      )}

      {/* Navigation Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { id: "products", icon: Package, label: "المخزن", color: "text-purple-400", bg: "bg-purple-900/20" },
          { id: "purchases", icon: ShoppingCart, label: "الشراء", color: "text-blue-400", bg: "bg-blue-900/20" },
          { id: "debts", icon: CreditCard, label: "الديون", color: "text-red-400", bg: "bg-red-900/20" },
          { id: "reports", icon: TrendingUp, label: "التقارير", color: "text-green-400", bg: "bg-green-900/20" },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setActivePage(item.id)}
              className="card-dark p-4 flex flex-col items-center gap-2 hover:border-slate-500 transition-all"
            >
              <div className={`w-10 h-10 rounded-xl ${item.bg} flex items-center justify-center`}>
                <Icon size={20} className={item.color} />
              </div>
              <span className="text-slate-300 text-sm">{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
