"use client";
import { useState, useEffect } from "react";
import { Plus, Trash2, X } from "lucide-react";
import toast from "react-hot-toast";

interface InvoiceItem {
  productId: number;
  productName: string;
  quantity: string;
  buyPrice: string;
  sellPrice: string;
  totalPrice: number;
}

interface InvoiceFormProps {
  type: "purchase" | "sale";
  editData?: any;
  onClose: () => void;
  onSaved: () => void;
}

export default function InvoiceForm({ type, editData, onClose, onSaved }: InvoiceFormProps) {
  const [products, setProducts] = useState<any[]>([]);
  const [items, setItems] = useState<InvoiceItem[]>([]);
  const [form, setForm] = useState({
    partyName: "",
    invoiceNumber: "",
    discountAmount: "0",
    paidAmount: "",
    isCredit: false,
    notes: "",
    invoiceDate: new Date().toISOString().slice(0, 16),
  });

  useEffect(() => {
    fetch("/api/products").then(r => r.json()).then(setProducts);
    if (editData) {
      setForm({
        partyName: editData.customerName || editData.supplierName || "",
        invoiceNumber: editData.invoiceNumber || "",
        discountAmount: editData.discountAmount || "0",
        paidAmount: editData.paidAmount || "",
        isCredit: editData.isCredit || false,
        notes: editData.notes || "",
        invoiceDate: editData.invoiceDate ? new Date(editData.invoiceDate).toISOString().slice(0, 16) : new Date().toISOString().slice(0, 16),
      });
      if (editData.items) {
        setItems(editData.items.map((i: any) => ({
          productId: i.productId,
          productName: i.productName,
          quantity: String(i.quantity),
          buyPrice: String(i.buyPrice),
          sellPrice: String(i.sellPrice || i.buyPrice),
          totalPrice: parseFloat(i.totalPrice),
        })));
      }
    }
  }, [editData]);

  const addItem = () => {
    setItems([...items, { productId: 0, productName: "", quantity: "1", buyPrice: "", sellPrice: "", totalPrice: 0 }]);
  };

  const removeItem = (i: number) => setItems(items.filter((_, idx) => idx !== i));

  const updateItem = (index: number, field: string, value: string) => {
    const newItems = [...items];
    const item = { ...newItems[index], [field]: value };
    if (field === "productId") {
      const prod = products.find(p => p.id === parseInt(value));
      if (prod) {
        item.productName = prod.name;
        item.buyPrice = prod.buyPrice;
        item.sellPrice = prod.sellPrice;
      }
    }
    const qty = parseFloat(item.quantity) || 0;
    const price = type === "purchase" ? parseFloat(item.buyPrice) || 0 : parseFloat(item.sellPrice) || 0;
    item.totalPrice = qty * price;
    newItems[index] = item;
    setItems(newItems);
  };

  const subTotal = items.reduce((s, i) => s + i.totalPrice, 0);
  const discount = parseFloat(form.discountAmount) || 0;
  const total = subTotal - discount;
  const paid = parseFloat(form.paidAmount) || 0;
  const remaining = total - paid;

  const handleSubmit = async () => {
    if (items.length === 0 || items.some(i => !i.productId)) {
      toast.error("أضف منتجات صحيحة");
      return;
    }
    try {
      const payload = {
        [type === "purchase" ? "supplierName" : "customerName"]: form.partyName,
        invoiceNumber: form.invoiceNumber,
        items: items.map(i => ({
          productId: i.productId,
          quantity: i.quantity,
          buyPrice: i.buyPrice,
          sellPrice: i.sellPrice,
        })),
        discountAmount: form.discountAmount,
        paidAmount: form.paidAmount || String(total),
        isCredit: form.isCredit,
        notes: form.notes,
        invoiceDate: form.invoiceDate,
      };

      const url = type === "purchase"
        ? (editData ? `/api/purchases/${editData.id}` : "/api/purchases")
        : (editData ? `/api/sales/${editData.id}` : "/api/sales");

      await fetch(url, {
        method: editData ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      toast.success(editData ? "تم التحديث" : "تم الحفظ");
      onSaved();
    } catch {
      toast.error("حدث خطأ");
    }
  };

  const isSale = type === "sale";

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-content" style={{ maxWidth: "800px" }}>
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-bold text-white">
            {editData ? "تعديل" : "إضافة"} فاتورة {isSale ? "بيع" : "شراء"}
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X size={20} />
          </button>
        </div>

        {/* Form Header */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label className="label-dark">{isSale ? "العميل" : "المورد"}</label>
            <input className="input-dark" value={form.partyName} onChange={e => setForm({ ...form, partyName: e.target.value })}
              placeholder={isSale ? "اسم العميل" : "اسم المورد"} />
          </div>
          <div>
            <label className="label-dark">رقم الفاتورة</label>
            <input className="input-dark" value={form.invoiceNumber} onChange={e => setForm({ ...form, invoiceNumber: e.target.value })} placeholder="اختياري" />
          </div>
          <div>
            <label className="label-dark">التاريخ</label>
            <input className="input-dark" type="datetime-local" value={form.invoiceDate} onChange={e => setForm({ ...form, invoiceDate: e.target.value })} />
          </div>
          <div className="flex items-center gap-3 pt-5">
            <input type="checkbox" id="isCredit" checked={form.isCredit} onChange={e => setForm({ ...form, isCredit: e.target.checked })} className="w-4 h-4" />
            <label htmlFor="isCredit" className="text-slate-300 text-sm cursor-pointer">قسم الأجل (بالتقسيط)</label>
          </div>
        </div>

        {/* Items */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-3">
            <label className="text-white font-medium">المنتجات</label>
            <button className="btn-primary flex items-center gap-1 text-xs py-1.5 px-3" onClick={addItem}>
              <Plus size={14} />
              إضافة منتج
            </button>
          </div>
          <div className="space-y-2">
            {items.map((item, idx) => (
              <div key={idx} className="bg-slate-900 rounded-lg p-3 grid gap-2" style={{ gridTemplateColumns: "2fr 1fr 1fr 1fr auto" }}>
                <select
                  className="input-dark text-sm"
                  value={item.productId}
                  onChange={e => updateItem(idx, "productId", e.target.value)}
                >
                  <option value={0}>-- اختر منتج --</option>
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.name} (متاح: {parseFloat(p.quantity).toLocaleString()})</option>
                  ))}
                </select>
                <input className="input-dark text-sm" type="number" placeholder="الكمية"
                  value={item.quantity} onChange={e => updateItem(idx, "quantity", e.target.value)} />
                {!isSale ? (
                  <input className="input-dark text-sm" type="number" placeholder="سعر الشراء"
                    value={item.buyPrice} onChange={e => updateItem(idx, "buyPrice", e.target.value)} />
                ) : (
                  <div className="input-dark text-sm bg-slate-800 text-green-400 flex items-center">
                    {parseFloat(item.sellPrice || "0").toLocaleString("ar-EG", { minimumFractionDigits: 2 })}
                  </div>
                )}
                <div className="input-dark text-sm bg-slate-800 text-amber-400 flex items-center">
                  {item.totalPrice.toLocaleString("ar-EG", { minimumFractionDigits: 2 })}
                </div>
                <button className="btn-danger p-1.5" onClick={() => removeItem(idx)}>
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
            {items.length === 0 && (
              <div className="text-center text-slate-500 py-6 bg-slate-900 rounded-lg">
                أضف منتجات للفاتورة
              </div>
            )}
          </div>
        </div>

        {/* Totals */}
        <div className="bg-slate-900 rounded-lg p-4 mb-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-slate-400">الإجمالي قبل الخصم:</span>
                <span className="text-white">{subTotal.toLocaleString("ar-EG", { minimumFractionDigits: 2 })}</span>
              </div>
              <div>
                <label className="label-dark">الخصم (يدوي)</label>
                <input className="input-dark" type="number" value={form.discountAmount}
                  onChange={e => setForm({ ...form, discountAmount: e.target.value })} placeholder="0" />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-slate-400">الإجمالي بعد الخصم:</span>
                <span className="text-amber-400 font-bold">{total.toLocaleString("ar-EG", { minimumFractionDigits: 2 })}</span>
              </div>
              <div>
                <label className="label-dark">المبلغ المدفوع {form.isCredit ? "(عربون)" : ""}</label>
                <input className="input-dark" type="number" value={form.paidAmount}
                  onChange={e => setForm({ ...form, paidAmount: e.target.value })} placeholder={String(total.toFixed(2))} />
              </div>
              {form.isCredit && (
                <div className="mt-2 text-sm">
                  <span className="text-slate-400">المتبقي (أجل): </span>
                  <span className="text-red-400 font-bold">{remaining.toLocaleString("ar-EG", { minimumFractionDigits: 2 })}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Notes */}
        <div className="mb-4">
          <label className="label-dark">ملاحظات</label>
          <textarea className="input-dark" rows={2} value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="ملاحظات اختيارية..." />
        </div>

        <div className="flex gap-3">
          <button className="btn-primary flex-1" onClick={handleSubmit}>
            {editData ? "تحديث الفاتورة" : "حفظ الفاتورة"}
          </button>
          <button className="btn-danger flex-1" onClick={onClose}>إلغاء</button>
        </div>
      </div>
    </div>
  );
}
