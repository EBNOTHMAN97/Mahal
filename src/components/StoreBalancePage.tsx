"use client";
import { useEffect, useState } from "react";
import { Wallet, Save, Calendar, TrendingUp, DollarSign, Banknote, ShoppingCart } from "lucide-react";
import toast from "react-hot-toast";

export default function StoreBalancePage() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [data, setData] = useState<any>(null);
  const [openingBalance, setOpeningBalance] = useState("");
  const [appBalance, setAppBalance] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/store-balance?year=${year}&month=${month}`);
      const d = await res.json();
      setData(d);
      setOpeningBalance(String(d.openingBalance || ""));
      setAppBalance(String(d.appBalance || ""));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [year, month]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await fetch("/api/monthly-balance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          year,
          month,
          amount: parseFloat(openingBalance) || 0,
          appBalance: parseFloat(appBalance) || 0,
        }),
      });
      toast.success("تم الحفظ");
      fetchData();
    } catch {
      toast.error("حدث خطأ");
    } finally {
      setSaving(false);
    }
  };

  const fmt = (n: any) => parseFloat(String(n || 0)).toLocaleString("ar-EG", { minimumFractionDigits: 2 });
  const months = ["يناير", "فبراير", "مارس", "إبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];

  const computedBalance = (parseFloat(openingBalance) || 0) +
    (data?.totalSales || 0) +
    (data?.totalCashProfit || 0) -
    (data?.totalExpenses || 0) -
    (data?.totalPurchasesPaid || 0) +
    (parseFloat(appBalance) || 0);

  return (
    <div className="space-y-5 fade-in">
      <div>
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Wallet size={22} className="text-amber-400" />
          المبلغ المتواجد في المحل
        </h2>
        <p className="text-slate-400 text-sm mt-1">خزنة المحل والسيولة المتاحة</p>
      </div>

      {/* Period Selector */}
      <div className="card-dark p-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <Calendar size={16} className="text-slate-400" />
            <select
              className="input-dark"
              value={month}
              onChange={e => setMonth(parseInt(e.target.value))}
              style={{ width: "130px" }}
            >
              {months.map((m, i) => (
                <option key={i + 1} value={i + 1}>{m}</option>
              ))}
            </select>
            <input
              className="input-dark"
              type="number"
              value={year}
              onChange={e => setYear(parseInt(e.target.value))}
              style={{ width: "90px" }}
            />
          </div>
        </div>
      </div>

      {/* Opening Balance Input */}
      <div className="card-dark p-5" style={{ borderColor: "#b45309" }}>
        <h3 className="text-amber-400 font-bold mb-4 flex items-center gap-2">
          <Wallet size={18} />
          إعدادات الشهر: {months[month - 1]} {year}
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label-dark">رصيد بداية الشهر (مبلغ ثابت) *</label>
            <input
              className="input-dark text-xl font-bold"
              type="number"
              value={openingBalance}
              onChange={e => setOpeningBalance(e.target.value)}
              placeholder="0.00"
            />
            <p className="text-slate-500 text-xs mt-1">يُضاف تلقائياً للمبلغ المتواجد</p>
          </div>
          <div>
            <label className="label-dark">رصيد باقي التطبيقات (يدوي)</label>
            <input
              className="input-dark text-xl font-bold"
              type="number"
              value={appBalance}
              onChange={e => setAppBalance(e.target.value)}
              placeholder="0.00"
            />
            <p className="text-slate-500 text-xs mt-1">رصيد التطبيقات المختلفة</p>
          </div>
        </div>
        <button
          className="btn-primary mt-4 flex items-center gap-2"
          onClick={handleSave}
          disabled={saving}
        >
          <Save size={16} />
          {saving ? "جاري الحفظ..." : "حفظ إعدادات الشهر"}
        </button>
      </div>

      {loading ? (
        <div className="text-center py-10 text-amber-400">جاري التحميل...</div>
      ) : data ? (
        <>
          {/* Breakdown */}
          <div className="card-dark p-5">
            <h3 className="text-white font-bold mb-4">تفصيل المبلغ المتواجد</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center py-3 border-b border-slate-700">
                <div className="flex items-center gap-2">
                  <Wallet size={16} className="text-amber-400" />
                  <span className="text-slate-300">رصيد بداية الشهر</span>
                </div>
                <span className="text-amber-400 font-bold">+ {fmt(openingBalance)}</span>
              </div>
              <div className="flex justify-between items-center py-3 border-b border-slate-700">
                <div className="flex items-center gap-2">
                  <TrendingUp size={16} className="text-green-400" />
                  <span className="text-slate-300">إجمالي المبيعات</span>
                </div>
                <span className="text-green-400 font-bold">+ {fmt(data.totalSales)}</span>
              </div>
              <div className="flex justify-between items-center py-3 border-b border-slate-700">
                <div className="flex items-center gap-2">
                  <Banknote size={16} className="text-purple-400" />
                  <span className="text-slate-300">مكسب تحصيل الكاش</span>
                </div>
                <span className="text-purple-400 font-bold">+ {fmt(data.totalCashProfit)}</span>
              </div>
              <div className="flex justify-between items-center py-3 border-b border-slate-700">
                <div className="flex items-center gap-2">
                  <DollarSign size={16} className="text-red-400" />
                  <span className="text-slate-300">المصروفات</span>
                </div>
                <span className="text-red-400 font-bold">- {fmt(data.totalExpenses)}</span>
              </div>
              <div className="flex justify-between items-center py-3 border-b border-slate-700">
                <div className="flex items-center gap-2">
                  <ShoppingCart size={16} className="text-blue-400" />
                  <span className="text-slate-300">مدفوعات المشتريات</span>
                </div>
                <span className="text-blue-400 font-bold">- {fmt(data.totalPurchasesPaid)}</span>
              </div>
              <div className="flex justify-between items-center py-3 border-b border-slate-700">
                <div className="flex items-center gap-2">
                  <Wallet size={16} className="text-cyan-400" />
                  <span className="text-slate-300">رصيد باقي التطبيقات</span>
                </div>
                <span className="text-cyan-400 font-bold">+ {fmt(appBalance)}</span>
              </div>
            </div>
          </div>

          {/* Total Balance */}
          <div
            className="card-dark p-8 text-center"
            style={{ borderColor: computedBalance >= 0 ? "#15803d" : "#7f1d1d", borderWidth: "2px" }}
          >
            <div className="text-slate-400 text-sm mb-2">المبلغ المتواجد في المحل حالياً</div>
            <div className={`text-5xl font-bold mb-2 ${computedBalance >= 0 ? "text-green-400" : "text-red-400"}`}>
              {fmt(computedBalance)}
            </div>
            <div className="text-slate-400 text-lg">جنيه مصري</div>
            <div className="mt-4 text-sm text-slate-500">
              = بداية الشهر + المبيعات + الكاش - المصروفات - الشراء + التطبيقات
            </div>
          </div>

          {/* Additional Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="stat-card text-center">
              <div className="text-slate-400 text-xs mb-1">إجمالي المبيعات</div>
              <div className="text-xl font-bold text-amber-400">{fmt(data.totalSales)}</div>
            </div>
            <div className="stat-card text-center">
              <div className="text-slate-400 text-xs mb-1">المصروفات</div>
              <div className="text-xl font-bold text-red-400">{fmt(data.totalExpenses)}</div>
            </div>
            <div className="stat-card text-center">
              <div className="text-slate-400 text-xs mb-1">مدفوعات الشراء</div>
              <div className="text-xl font-bold text-blue-400">{fmt(data.totalPurchasesPaid)}</div>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
