"use client";
import { useEffect, useState } from "react";
import { CreditCard, Plus, Users, Building2, X } from "lucide-react";
import toast from "react-hot-toast";

export default function DebtsPage() {
  const [salesInvoices, setSalesInvoices] = useState<any[]>([]);
  const [purchaseInvoices, setPurchaseInvoices] = useState<any[]>([]);
  const [showPayModal, setShowPayModal] = useState(false);
  const [payForm, setPayForm] = useState({ type: "customer", referenceId: 0, amount: "", notes: "" });

  const fetchData = async () => {
    const [sales, purchases] = await Promise.all([
      fetch("/api/sales").then(r => r.json()),
      fetch("/api/purchases").then(r => r.json()),
    ]);
    setSalesInvoices(sales.filter((i: any) => parseFloat(i.remainingAmount) > 0));
    setPurchaseInvoices(purchases.filter((i: any) => parseFloat(i.remainingAmount) > 0));
  };

  useEffect(() => { fetchData(); }, []);

  const totalCustomerDebt = salesInvoices.reduce((s, i) => s + parseFloat(i.remainingAmount || 0), 0);
  const totalSupplierDebt = purchaseInvoices.reduce((s, i) => s + parseFloat(i.remainingAmount || 0), 0);

  const openPayModal = (type: "customer" | "supplier", refId: number, maxAmount: number) => {
    setPayForm({ type, referenceId: refId, amount: String(maxAmount), notes: "" });
    setShowPayModal(true);
  };

  const handlePayment = async () => {
    if (!payForm.amount || parseFloat(payForm.amount) <= 0) {
      toast.error("أدخل مبلغ صحيح");
      return;
    }
    try {
      await fetch("/api/debt-payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payForm),
      });
      toast.success("تم تسجيل الدفع");
      setShowPayModal(false);
      fetchData();
    } catch {
      toast.error("حدث خطأ");
    }
  };

  const fmt = (n: any) => parseFloat(String(n || 0)).toLocaleString("ar-EG", { minimumFractionDigits: 2 });

  return (
    <div className="space-y-6 fade-in">
      <div>
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <CreditCard size={22} className="text-purple-400" />
          قسم الديون
        </h2>
        <p className="text-slate-400 text-sm mt-1">إدارة الأجل والمديونيات</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 gap-4">
        <div className="stat-card" style={{ borderColor: "#166534" }}>
          <div className="flex items-center gap-2 mb-2">
            <Users size={18} className="text-green-400" />
            <span className="text-green-400 font-medium">مديونية العملاء</span>
          </div>
          <div className="text-2xl font-bold text-green-400">{fmt(totalCustomerDebt)} ج.م</div>
          <div className="text-slate-400 text-xs mt-1">أموال يجب تحصيلها من العملاء</div>
          <div className="text-slate-400 text-xs">{salesInvoices.length} فاتورة</div>
        </div>
        <div className="stat-card" style={{ borderColor: "#7f1d1d" }}>
          <div className="flex items-center gap-2 mb-2">
            <Building2 size={18} className="text-red-400" />
            <span className="text-red-400 font-medium">مديونية الموردين</span>
          </div>
          <div className="text-2xl font-bold text-red-400">{fmt(totalSupplierDebt)} ج.م</div>
          <div className="text-slate-400 text-xs mt-1">أموال يجب دفعها للموردين</div>
          <div className="text-slate-400 text-xs">{purchaseInvoices.length} فاتورة</div>
        </div>
      </div>

      {/* Customer Debts */}
      <div className="card-dark">
        <div className="p-4 border-b border-slate-700 flex items-center gap-2">
          <Users size={18} className="text-green-400" />
          <h3 className="text-white font-bold">ديون العملاء (مبالغ مستحقة التحصيل)</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full table-dark">
            <thead>
              <tr>
                <th className="text-right">العميل</th>
                <th className="text-right">رقم الفاتورة</th>
                <th className="text-right">إجمالي الفاتورة</th>
                <th className="text-right">المدفوع</th>
                <th className="text-right">المتبقي</th>
                <th className="text-right">التاريخ</th>
                <th className="text-right">سداد</th>
              </tr>
            </thead>
            <tbody>
              {salesInvoices.map((inv) => (
                <tr key={inv.id}>
                  <td className="text-white font-medium">{inv.customerName || "عميل عادي"}</td>
                  <td className="text-slate-400">{inv.invoiceNumber || `#${inv.id}`}</td>
                  <td className="text-amber-400">{fmt(inv.totalAmount)}</td>
                  <td className="text-green-400">{fmt(inv.paidAmount)}</td>
                  <td className="text-red-400 font-bold">{fmt(inv.remainingAmount)}</td>
                  <td className="text-slate-400 text-xs">{new Date(inv.invoiceDate).toLocaleDateString("ar-EG")}</td>
                  <td>
                    <button
                      className="btn-success flex items-center gap-1 text-xs"
                      onClick={() => openPayModal("customer", inv.id, parseFloat(inv.remainingAmount))}
                    >
                      <Plus size={12} />
                      تحصيل
                    </button>
                  </td>
                </tr>
              ))}
              {salesInvoices.length === 0 && (
                <tr><td colSpan={7} className="text-center text-slate-500 py-8">لا توجد ديون من العملاء</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Supplier Debts */}
      <div className="card-dark">
        <div className="p-4 border-b border-slate-700 flex items-center gap-2">
          <Building2 size={18} className="text-red-400" />
          <h3 className="text-white font-bold">ديون الموردين (مبالغ مستحقة الدفع)</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full table-dark">
            <thead>
              <tr>
                <th className="text-right">المورد</th>
                <th className="text-right">رقم الفاتورة</th>
                <th className="text-right">إجمالي الفاتورة</th>
                <th className="text-right">المدفوع</th>
                <th className="text-right">المتبقي</th>
                <th className="text-right">التاريخ</th>
                <th className="text-right">سداد</th>
              </tr>
            </thead>
            <tbody>
              {purchaseInvoices.map((inv) => (
                <tr key={inv.id}>
                  <td className="text-white font-medium">{inv.supplierName || "غير محدد"}</td>
                  <td className="text-slate-400">{inv.invoiceNumber || `#${inv.id}`}</td>
                  <td className="text-amber-400">{fmt(inv.totalAmount)}</td>
                  <td className="text-green-400">{fmt(inv.paidAmount)}</td>
                  <td className="text-red-400 font-bold">{fmt(inv.remainingAmount)}</td>
                  <td className="text-slate-400 text-xs">{new Date(inv.invoiceDate).toLocaleDateString("ar-EG")}</td>
                  <td>
                    <button
                      className="btn-danger flex items-center gap-1 text-xs"
                      onClick={() => openPayModal("supplier", inv.id, parseFloat(inv.remainingAmount))}
                    >
                      <Plus size={12} />
                      دفع
                    </button>
                  </td>
                </tr>
              ))}
              {purchaseInvoices.length === 0 && (
                <tr><td colSpan={7} className="text-center text-slate-500 py-8">لا توجد ديون للموردين</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Payment Modal */}
      {showPayModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowPayModal(false)}>
          <div className="modal-content" style={{ maxWidth: "450px" }}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-white">
                {payForm.type === "customer" ? "تحصيل من العميل" : "دفع للمورد"}
              </h3>
              <button onClick={() => setShowPayModal(false)} className="text-slate-400 hover:text-white"><X size={20} /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="label-dark">المبلغ *</label>
                <input className="input-dark text-xl font-bold" type="number" value={payForm.amount}
                  onChange={e => setPayForm({ ...payForm, amount: e.target.value })} placeholder="0.00" />
              </div>
              <div>
                <label className="label-dark">ملاحظات</label>
                <input className="input-dark" value={payForm.notes}
                  onChange={e => setPayForm({ ...payForm, notes: e.target.value })} placeholder="اختياري" />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                className={`flex-1 py-3 rounded-lg font-bold ${payForm.type === "customer" ? "btn-success" : "btn-danger"}`}
                onClick={handlePayment}
              >
                {payForm.type === "customer" ? "تأكيد التحصيل" : "تأكيد الدفع"}
              </button>
              <button className="flex-1 btn-secondary" onClick={() => setShowPayModal(false)}>إلغاء</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
