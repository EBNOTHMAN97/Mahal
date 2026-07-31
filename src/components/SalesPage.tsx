"use client";
import { useEffect, useState } from "react";
import { Plus, Edit2, Trash2, TrendingUp, ChevronDown, ChevronUp } from "lucide-react";
import toast from "react-hot-toast";
import InvoiceForm from "./InvoiceForm";

interface SalesPageProps {
  showFormInit?: boolean;
  onFormClosed?: () => void;
}

export default function SalesPage({ showFormInit = false, onFormClosed }: SalesPageProps) {
  const [invoices, setInvoices] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(showFormInit);
  const [editInvoice, setEditInvoice] = useState<any>(null);
  const [expandedId, setExpandedId] = useState<number | null>(null);

  useEffect(() => { setShowForm(showFormInit); }, [showFormInit]);

  const fetchInvoices = async () => {
    const res = await fetch("/api/sales");
    setInvoices(await res.json());
  };

  useEffect(() => { fetchInvoices(); }, []);

  const handleDelete = async (id: number) => {
    if (!confirm("حذف هذه الفاتورة؟")) return;
    await fetch(`/api/sales/${id}`, { method: "DELETE" });
    toast.success("تم الحذف");
    fetchInvoices();
  };

  const handleClose = () => {
    setShowForm(false);
    setEditInvoice(null);
    onFormClosed?.();
  };

  const fmt = (n: any) => parseFloat(String(n || 0)).toLocaleString("ar-EG", { minimumFractionDigits: 2 });

  return (
    <div className="space-y-5 fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <TrendingUp size={22} className="text-amber-400" />
            فواتير البيع
          </h2>
          <p className="text-slate-400 text-sm">{invoices.length} فاتورة</p>
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={() => { setEditInvoice(null); setShowForm(true); }}>
          <Plus size={16} />
          فاتورة بيع جديدة
        </button>
      </div>

      <div className="space-y-3">
        {invoices.map((inv) => (
          <div key={inv.id} className="card-dark overflow-hidden">
            <div
              className="p-4 flex items-center justify-between cursor-pointer"
              onClick={() => setExpandedId(expandedId === inv.id ? null : inv.id)}
            >
              <div className="flex items-center gap-3">
                {expandedId === inv.id ? <ChevronUp size={16} className="text-slate-400" /> : <ChevronDown size={16} className="text-slate-400" />}
                <div>
                  <div className="text-white font-medium">
                    {inv.customerName || "عميل عادي"}
                    {inv.invoiceNumber && <span className="text-slate-400 text-xs mr-2">#{inv.invoiceNumber}</span>}
                  </div>
                  <div className="text-slate-400 text-xs">
                    {new Date(inv.invoiceDate).toLocaleDateString("ar-EG", { year: "numeric", month: "short", day: "numeric" })}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <div className="text-amber-400 font-bold">{fmt(inv.totalAmount)} ج.م</div>
                  <div className="text-green-400 text-xs">ربح: {fmt(inv.profitAmount)}</div>
                  {parseFloat(inv.remainingAmount) > 0 && (
                    <div className="text-red-400 text-xs">أجل: {fmt(inv.remainingAmount)}</div>
                  )}
                </div>
                {inv.isCredit && <span className="badge-warning">أجل</span>}
                {parseFloat(inv.remainingAmount) === 0 && <span className="badge-success">مكتملة</span>}
                <button className="btn-secondary p-1.5" onClick={e => { e.stopPropagation(); setEditInvoice(inv); setShowForm(true); }}>
                  <Edit2 size={14} />
                </button>
                <button className="btn-danger p-1.5" onClick={e => { e.stopPropagation(); handleDelete(inv.id); }}>
                  <Trash2 size={14} />
                </button>
              </div>
            </div>

            {expandedId === inv.id && (
              <div className="border-t border-slate-700 p-4">
                <table className="w-full table-dark">
                  <thead>
                    <tr>
                      <th className="text-right">المنتج</th>
                      <th className="text-right">الكمية</th>
                      <th className="text-right">سعر البيع</th>
                      <th className="text-right">الإجمالي</th>
                    </tr>
                  </thead>
                  <tbody>
                    {inv.items?.map((item: any, i: number) => (
                      <tr key={i}>
                        <td className="text-white">{item.productName}</td>
                        <td>{fmt(item.quantity)}</td>
                        <td className="text-green-400">{fmt(item.sellPrice)}</td>
                        <td className="text-amber-400">{fmt(item.totalPrice)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="mt-3 grid grid-cols-3 gap-3 text-sm">
                  <div><span className="text-slate-400">الخصم: </span><span className="text-red-400">{fmt(inv.discountAmount)}</span></div>
                  <div><span className="text-slate-400">المدفوع: </span><span className="text-green-400">{fmt(inv.paidAmount)}</span></div>
                  <div><span className="text-slate-400">الربح: </span><span className="text-green-400 font-bold">{fmt(inv.profitAmount)}</span></div>
                  {inv.notes && <div className="col-span-3 text-slate-400 text-xs">{inv.notes}</div>}
                </div>
              </div>
            )}
          </div>
        ))}
        {invoices.length === 0 && (
          <div className="card-dark p-10 text-center text-slate-500">لا توجد فواتير بيع</div>
        )}
      </div>

      {showForm && (
        <InvoiceForm
          type="sale"
          editData={editInvoice}
          onClose={handleClose}
          onSaved={() => { handleClose(); fetchInvoices(); }}
        />
      )}
    </div>
  );
}
