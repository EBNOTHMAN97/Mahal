"use client";
import { useEffect, useState } from "react";
import { BarChart2, TrendingUp, DollarSign, Banknote, ShoppingCart, Calendar } from "lucide-react";

export default function ReportsPage() {
  const [reportType, setReportType] = useState<"daily" | "monthly" | "yearly">("daily");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const fetchReport = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/reports?type=${reportType}&date=${date}`);
      setData(await res.json());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchReport(); }, [reportType, date]);

  const fmt = (n: number) => (n || 0).toLocaleString("ar-EG", { minimumFractionDigits: 2 });

  const statCards = data ? [
    { label: "إجمالي المبيعات", value: data.totalSales, color: "text-amber-400", icon: TrendingUp, bg: "bg-amber-900/20" },
    { label: "إجمالي الشراء", value: data.totalPurchases, color: "text-blue-400", icon: ShoppingCart, bg: "bg-blue-900/20" },
    { label: "ربح المبيعات", value: data.totalProfit, color: "text-green-400", icon: Banknote, bg: "bg-green-900/20" },
    { label: "مكسب الكاش", value: data.totalCashProfit, color: "text-purple-400", icon: Banknote, bg: "bg-purple-900/20" },
    { label: "المصروفات", value: data.totalExpenses, color: "text-red-400", icon: DollarSign, bg: "bg-red-900/20" },
    { label: "صافي الربح", value: data.netProfit, color: data?.netProfit >= 0 ? "text-green-400" : "text-red-400", icon: BarChart2, bg: "bg-slate-800" },
  ] : [];

  return (
    <div className="space-y-5 fade-in">
      <div>
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <BarChart2 size={22} className="text-amber-400" />
          التقارير والإحصائيات
        </h2>
      </div>

      {/* Filters */}
      <div className="card-dark p-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex gap-2">
            {(["daily", "monthly", "yearly"] as const).map((type) => {
              const labels = { daily: "يومي", monthly: "شهري", yearly: "سنوي" };
              return (
                <button
                  key={type}
                  onClick={() => setReportType(type)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    reportType === type
                      ? "bg-amber-800 text-amber-200"
                      : "bg-slate-800 text-slate-400 hover:bg-slate-700"
                  }`}
                >
                  {labels[type]}
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-2">
            <Calendar size={16} className="text-slate-400" />
            <input
              className="input-dark"
              type="date"
              value={date}
              onChange={e => setDate(e.target.value)}
              style={{ width: "160px" }}
            />
          </div>
          <button className="btn-primary" onClick={fetchReport}>
            تحديث
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-10 text-amber-400">جاري التحميل...</div>
      ) : data ? (
        <>
          {/* Period Info */}
          <div className="text-slate-400 text-sm">
            الفترة: {new Date(data.startDate).toLocaleDateString("ar-EG")} → {new Date(data.endDate).toLocaleDateString("ar-EG")}
          </div>

          {/* Stat Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
            {statCards.map((card) => {
              const Icon = card.icon;
              return (
                <div key={card.label} className={`stat-card ${card.bg}`}>
                  <div className="flex items-center gap-2 mb-2">
                    <Icon size={18} className={card.color} />
                    <span className="text-slate-400 text-sm">{card.label}</span>
                  </div>
                  <div className={`text-2xl font-bold ${card.color}`}>{fmt(card.value)}</div>
                  <div className="text-slate-500 text-xs mt-1">ج.م</div>
                </div>
              );
            })}
          </div>

          {/* Net Profit Highlight */}
          <div
            className="card-dark p-6 text-center"
            style={{ borderColor: (data.netProfit || 0) >= 0 ? "#166534" : "#7f1d1d" }}
          >
            <div className="text-slate-400 text-sm mb-2">صافي الربح بعد خصم المصروفات</div>
            <div className={`text-4xl font-bold ${(data.netProfit || 0) >= 0 ? "text-green-400" : "text-red-400"}`}>
              {fmt(data.netProfit || 0)} ج.م
            </div>
            <div className="mt-4 text-sm text-slate-400">
              = ربح المبيعات ({fmt(data.totalProfit)}) + مكسب الكاش ({fmt(data.totalCashProfit)}) - المصروفات ({fmt(data.totalExpenses)})
            </div>
          </div>

          {/* Breakdown */}
          <div className="card-dark p-5">
            <h3 className="text-white font-bold mb-4">تفاصيل الحسابات</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center py-2 border-b border-slate-700">
                <span className="text-slate-400">إجمالي المبيعات</span>
                <span className="text-amber-400 font-bold">+ {fmt(data.totalSales)}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-slate-700">
                <span className="text-slate-400">تكلفة المبيعات (الشراء)</span>
                <span className="text-blue-400">- {fmt(data.totalSales - data.totalProfit)}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-slate-700">
                <span className="text-slate-400">ربح المبيعات الصافي</span>
                <span className="text-green-400 font-bold">{fmt(data.totalProfit)}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-slate-700">
                <span className="text-slate-400">مكسب تحصيل الكاش</span>
                <span className="text-purple-400">+ {fmt(data.totalCashProfit)}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-slate-700">
                <span className="text-slate-400">المصروفات الكلية</span>
                <span className="text-red-400">- {fmt(data.totalExpenses)}</span>
              </div>
              <div className="flex justify-between items-center py-2 font-bold">
                <span className="text-white text-lg">صافي الربح</span>
                <span className={`text-lg ${(data.netProfit || 0) >= 0 ? "text-green-400" : "text-red-400"}`}>
                  {fmt(data.netProfit || 0)} ج.م
                </span>
              </div>
            </div>
          </div>

          {/* Counts */}
          <div className="grid grid-cols-2 gap-4">
            <div className="stat-card text-center">
              <div className="text-3xl font-bold text-amber-400">{data.salesCount}</div>
              <div className="text-slate-400 text-sm">فاتورة بيع</div>
            </div>
            <div className="stat-card text-center">
              <div className="text-3xl font-bold text-blue-400">{data.purchaseCount}</div>
              <div className="text-slate-400 text-sm">فاتورة شراء</div>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
