"use client";
import { useEffect, useState } from "react";
import { Plus, Edit2, Trash2, DollarSign } from "lucide-react";
import toast from "react-hot-toast";

const CATEGORIES = [
  "إيجار", "كهرباء", "مياه", "رواتب", "مواصلات", "صيانة",
  "مستلزمات مكتبية", "تسويق وإعلان", "ضرائب ورسوم", "مصروفات متنوعة", "أخرى"
];

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<any>(null);
  const [form, setForm] = useState({ category: CATEGORIES[0], description: "", amount: "", expenseDate: new Date().toISOString().slice(0, 16) });

  const fetchExpenses = async () => {
    const res = await fetch("/api/expenses");
    setExpenses(await res.json());
  };

  useEffect(() => { fetchExpenses(); }, []);

  const openAdd = () => {
    setEditItem(null);
    setForm({ category: CATEGORIES[0], description: "", amount: "", expenseDate: new Date().toISOString().slice(0, 16) });
    setShowModal(true);
  };

  const openEdit = (item: any) => {
    setEditItem(item);
    setForm({
      category: item.category,
      description: item.description || "",
      amount: item.amount,
      expenseDate: new Date(item.expenseDate).toISOString().slice(0, 16),
    });
    setShowModal(true);
  };

  const handleSubmit = async () => {
    if (!form.amount || parseFloat(form.amount) <= 0) {
      toast.error("أدخل مبلغ صحيح");
      return;
    }
    try {
      if (editItem) {
        await fetch(`/api/expenses/${editItem.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        toast.success("تم التحديث");
      } else {
        await fetch("/api/expenses", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        toast.success("تم إضافة المصروف");
      }
      setShowModal(false);
      fetchExpenses();
    } catch {
      toast.error("حدث خطأ");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("حذف هذا المصروف؟")) return;
    await fetch(`/api/expenses/${id}`, { method: "DELETE" });
    toast.success("تم الحذف");
    fetchExpenses();
  };

  const fmt = (n: any) => parseFloat(String(n || 0)).toLocaleString("ar-EG", { minimumFractionDigits: 2 });
  const total = expenses.reduce((s, e) => s + parseFloat(e.amount || 0), 0);

  return (
    <div className="space-y-5 fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <DollarSign size={22} className="text-red-400" />
            المصروفات
          </h2>
          <p className="text-slate-400 text-sm">الإجمالي: {fmt(total)} ج.م</p>
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={openAdd}>
          <Plus size={16} />
          مصروف جديد
        </button>
      </div>

      {/* Summary by category */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {Object.entries(
          expenses.reduce((acc: any, e: any) => {
            acc[e.category] = (acc[e.category] || 0) + parseFloat(e.amount || 0);
            return acc;
          }, {})
        ).map(([cat, amount]) => (
          <div key={cat} className="stat-card">
            <div className="text-slate-400 text-xs mb-1">{cat}</div>
            <div className="text-red-400 font-bold">{fmt(amount as number)}</div>
          </div>
        ))}
      </div>

      <div className="card-dark overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full table-dark">
            <thead>
              <tr>
                <th className="text-right">الفئة</th>
                <th className="text-right">الوصف</th>
                <th className="text-right">المبلغ</th>
                <th className="text-right">التاريخ</th>
                <th className="text-right">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {expenses.map((e) => (
                <tr key={e.id}>
                  <td><span className="badge-danger">{e.category}</span></td>
                  <td className="text-slate-300">{e.description || "-"}</td>
                  <td className="text-red-400 font-bold">{fmt(e.amount)}</td>
                  <td className="text-slate-400 text-xs">{new Date(e.expenseDate).toLocaleDateString("ar-EG")}</td>
                  <td>
                    <div className="flex items-center gap-2">
                      <button className="btn-secondary p-1.5" onClick={() => openEdit(e)}><Edit2 size={14} /></button>
                      <button className="btn-danger p-1.5" onClick={() => handleDelete(e.id)}><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {expenses.length === 0 && (
                <tr><td colSpan={5} className="text-center text-slate-500 py-10">لا توجد مصروفات</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal-content" style={{ maxWidth: "500px" }}>
            <h3 className="text-lg font-bold text-white mb-5">{editItem ? "تعديل مصروف" : "إضافة مصروف"}</h3>
            <div className="space-y-4">
              <div>
                <label className="label-dark">الفئة</label>
                <select className="input-dark" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="label-dark">الوصف</label>
                <input className="input-dark" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="تفاصيل المصروف" />
              </div>
              <div>
                <label className="label-dark">المبلغ *</label>
                <input className="input-dark" type="number" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} placeholder="0.00" />
              </div>
              <div>
                <label className="label-dark">التاريخ</label>
                <input className="input-dark" type="datetime-local" value={form.expenseDate} onChange={e => setForm({ ...form, expenseDate: e.target.value })} />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button className="btn-primary flex-1" onClick={handleSubmit}>{editItem ? "تحديث" : "إضافة"}</button>
              <button className="btn-danger flex-1" onClick={() => setShowModal(false)}>إلغاء</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
