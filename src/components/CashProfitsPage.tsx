"use client";
import { useEffect, useState } from "react";
import { Plus, Edit2, Trash2, Banknote, X } from "lucide-react";
import toast from "react-hot-toast";

interface CashProfitsPageProps {
  showModalInit?: boolean;
  onModalClosed?: () => void;
}

export default function CashProfitsPage({ showModalInit = false, onModalClosed }: CashProfitsPageProps) {
  const [profits, setProfits] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(showModalInit);
  const [editItem, setEditItem] = useState<any>(null);
  const [form, setForm] = useState({ amount: "", notes: "", profitDate: new Date().toISOString().slice(0, 16) });

  useEffect(() => { setShowModal(showModalInit); }, [showModalInit]);

  const fetchProfits = async () => {
    const res = await fetch("/api/cash-profits");
    setProfits(await res.json());
  };

  useEffect(() => { fetchProfits(); }, []);

  const openAdd = () => {
    setEditItem(null);
    setForm({ amount: "", notes: "", profitDate: new Date().toISOString().slice(0, 16) });
    setShowModal(true);
  };

  const openEdit = (item: any) => {
    setEditItem(item);
    setForm({ amount: item.amount, notes: item.notes || "", profitDate: new Date(item.profitDate).toISOString().slice(0, 16) });
    setShowModal(true);
  };

  const handleClose = () => {
    setShowModal(false);
    setEditItem(null);
    onModalClosed?.();
  };

  const handleSubmit = async () => {
    if (!form.amount || parseFloat(form.amount) <= 0) {
      toast.error("أدخل مبلغ صحيح");
      return;
    }
    try {
      if (editItem) {
        await fetch(`/api/cash-profits/${editItem.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        toast.success("تم التحديث");
      } else {
        await fetch("/api/cash-profits", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        toast.success("تم إضافة مكسب الكاش");
      }
      handleClose();
      fetchProfits();
    } catch {
      toast.error("حدث خطأ");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("حذف هذا السجل؟")) return;
    await fetch(`/api/cash-profits/${id}`, { method: "DELETE" });
    toast.success("تم الحذف");
    fetchProfits();
  };

  const fmt = (n: any) => parseFloat(String(n || 0)).toLocaleString("ar-EG", { minimumFractionDigits: 2 });
  const total = profits.reduce((s, p) => s + parseFloat(p.amount || 0), 0);
  const todayTotal = profits
    .filter(p => new Date(p.profitDate).toDateString() === new Date().toDateString())
    .reduce((s, p) => s + parseFloat(p.amount || 0), 0);

  return (
    <div className="space-y-5 fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Banknote size={22} className="text-green-400" />
            مكسب تحصيل الكاش
          </h2>
          <p className="text-slate-400 text-sm">الإجمالي الكلي: {fmt(total)} ج.م</p>
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={openAdd}>
          <Plus size={16} />
          إضافة مكسب كاش
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="stat-card">
          <div className="text-slate-400 text-sm mb-1">مكسب الكاش اليوم</div>
          <div className="text-2xl font-bold text-green-400">{fmt(todayTotal)} ج.م</div>
        </div>
        <div className="stat-card">
          <div className="text-slate-400 text-sm mb-1">إجمالي مكسب الكاش</div>
          <div className="text-2xl font-bold text-amber-400">{fmt(total)} ج.م</div>
        </div>
      </div>

      <div className="card-dark overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full table-dark">
            <thead>
              <tr>
                <th className="text-right">المبلغ</th>
                <th className="text-right">ملاحظات</th>
                <th className="text-right">التاريخ</th>
                <th className="text-right">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {profits.map((p) => (
                <tr key={p.id}>
                  <td className="text-green-400 font-bold text-lg">{fmt(p.amount)} ج.م</td>
                  <td className="text-slate-300">{p.notes || "-"}</td>
                  <td className="text-slate-400 text-xs">
                    {new Date(p.profitDate).toLocaleDateString("ar-EG", { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      <button className="btn-secondary p-1.5" onClick={() => openEdit(p)}><Edit2 size={14} /></button>
                      <button className="btn-danger p-1.5" onClick={() => handleDelete(p.id)}><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {profits.length === 0 && (
                <tr><td colSpan={4} className="text-center text-slate-500 py-10">لا توجد سجلات</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && handleClose()}>
          <div className="modal-content" style={{ maxWidth: "450px" }}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-white">{editItem ? "تعديل" : "إضافة"} مكسب كاش</h3>
              <button onClick={handleClose} className="text-slate-400 hover:text-white"><X size={20} /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="label-dark">مبلغ مكسب التحصيل النقدي *</label>
                <input className="input-dark text-2xl font-bold" type="number" value={form.amount}
                  onChange={e => setForm({ ...form, amount: e.target.value })} placeholder="0.00" />
              </div>
              <div>
                <label className="label-dark">ملاحظات</label>
                <input className="input-dark" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="ملاحظات اختيارية" />
              </div>
              <div>
                <label className="label-dark">التاريخ</label>
                <input className="input-dark" type="datetime-local" value={form.profitDate} onChange={e => setForm({ ...form, profitDate: e.target.value })} />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button className="btn-primary flex-1 text-lg py-3" onClick={handleSubmit}>{editItem ? "تحديث" : "إضافة"}</button>
              <button className="btn-danger flex-1" onClick={handleClose}>إلغاء</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
