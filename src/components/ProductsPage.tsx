"use client";
import { useEffect, useState } from "react";
import { Plus, Edit2, Trash2, AlertTriangle, Package, Search } from "lucide-react";
import toast from "react-hot-toast";

interface Product {
  id: number;
  name: string;
  unit: string;
  buyPrice: string;
  sellPrice: string;
  quantity: string;
  minQuantity: string;
  openingStock: string;
  createdAt: string;
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({
    name: "", unit: "قطعة", buyPrice: "", sellPrice: "",
    quantity: "", minQuantity: "5", openingStock: "",
  });

  const fetchProducts = async () => {
    const res = await fetch(`/api/products${search ? `?search=${search}` : ""}`);
    setProducts(await res.json());
  };

  useEffect(() => { fetchProducts(); }, [search]);

  const openAdd = () => {
    setEditProduct(null);
    setForm({ name: "", unit: "قطعة", buyPrice: "", sellPrice: "", quantity: "", minQuantity: "5", openingStock: "" });
    setShowModal(true);
  };

  const openEdit = (p: Product) => {
    setEditProduct(p);
    setForm({
      name: p.name, unit: p.unit, buyPrice: p.buyPrice, sellPrice: p.sellPrice,
      quantity: p.quantity, minQuantity: p.minQuantity, openingStock: p.openingStock,
    });
    setShowModal(true);
  };

  const handleSubmit = async () => {
    if (!form.name || !form.sellPrice) {
      toast.error("أدخل اسم المنتج وسعر البيع");
      return;
    }
    try {
      if (editProduct) {
        await fetch(`/api/products/${editProduct.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        toast.success("تم تحديث المنتج");
      } else {
        await fetch("/api/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...form, openingStock: form.openingStock || form.quantity }),
        });
        toast.success("تم إضافة المنتج");
      }
      setShowModal(false);
      fetchProducts();
    } catch {
      toast.error("حدث خطأ");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("هل تريد حذف هذا المنتج؟")) return;
    try {
      await fetch(`/api/products/${id}`, { method: "DELETE" });
      toast.success("تم الحذف");
      fetchProducts();
    } catch {
      toast.error("حدث خطأ");
    }
  };

  const fmt = (n: string | number) => parseFloat(String(n || 0)).toLocaleString("ar-EG", { minimumFractionDigits: 2 });
  const isLow = (p: Product) => parseFloat(p.quantity) <= parseFloat(p.minQuantity);

  return (
    <div className="space-y-5 fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Package size={22} className="text-amber-400" />
            المخزن والمنتجات
          </h2>
          <p className="text-slate-400 text-sm mt-1">{products.length} منتج</p>
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={openAdd}>
          <Plus size={16} />
          منتج جديد
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          className="input-dark pr-10"
          placeholder="بحث عن منتج..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* Table */}
      <div className="card-dark overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full table-dark">
            <thead>
              <tr>
                <th className="text-right">المنتج</th>
                <th className="text-right">الوحدة</th>
                <th className="text-right">سعر الشراء</th>
                <th className="text-right">سعر البيع</th>
                <th className="text-right">الكمية</th>
                <th className="text-right">الحد الأدنى</th>
                <th className="text-right">الحالة</th>
                <th className="text-right">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} className={isLow(p) ? "bg-amber-900/10" : ""}>
                  <td>
                    <div className="font-medium text-white">{p.name}</div>
                    <div className="text-xs text-slate-500">رصيد بداية: {fmt(p.openingStock)}</div>
                  </td>
                  <td className="text-slate-300">{p.unit}</td>
                  <td className="text-blue-400">{fmt(p.buyPrice)}</td>
                  <td className="text-green-400 font-medium">{fmt(p.sellPrice)}</td>
                  <td className={`font-bold ${isLow(p) ? "text-amber-400" : "text-white"}`}>
                    {fmt(p.quantity)}
                  </td>
                  <td className="text-slate-400">{fmt(p.minQuantity)}</td>
                  <td>
                    {isLow(p) ? (
                      <span className="badge-warning flex items-center gap-1">
                        <AlertTriangle size={10} />
                        تحذير
                      </span>
                    ) : (
                      <span className="badge-success">متاح</span>
                    )}
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      <button className="btn-secondary p-1.5" onClick={() => openEdit(p)}>
                        <Edit2 size={14} />
                      </button>
                      <button className="btn-danger p-1.5" onClick={() => handleDelete(p.id)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {products.length === 0 && (
                <tr>
                  <td colSpan={8} className="text-center text-slate-500 py-10">
                    لا توجد منتجات
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal-content">
            <h3 className="text-lg font-bold text-white mb-5">
              {editProduct ? "تعديل منتج" : "إضافة منتج جديد"}
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="label-dark">اسم المنتج *</label>
                <input className="input-dark" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="اسم المنتج" />
              </div>
              <div>
                <label className="label-dark">الوحدة</label>
                <select className="input-dark" value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })}>
                  {["قطعة", "كيلو", "لتر", "علبة", "كرتون", "متر", "دزينة", "جرام"].map(u => (
                    <option key={u} value={u}>{u}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label-dark">الحد الأدنى للتنبيه</label>
                <input className="input-dark" type="number" value={form.minQuantity} onChange={e => setForm({ ...form, minQuantity: e.target.value })} />
              </div>
              <div>
                <label className="label-dark">سعر الشراء</label>
                <input className="input-dark" type="number" value={form.buyPrice} onChange={e => setForm({ ...form, buyPrice: e.target.value })} placeholder="0.00" />
              </div>
              <div>
                <label className="label-dark">سعر البيع *</label>
                <input className="input-dark" type="number" value={form.sellPrice} onChange={e => setForm({ ...form, sellPrice: e.target.value })} placeholder="0.00" />
              </div>
              {editProduct ? (
                <div className="col-span-2">
                  <label className="label-dark">الكمية الحالية</label>
                  <input className="input-dark" type="number" value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })} />
                </div>
              ) : (
                <div className="col-span-2">
                  <label className="label-dark">رصيد بداية المدة (الكمية الأولية)</label>
                  <input className="input-dark" type="number" value={form.openingStock} onChange={e => setForm({ ...form, openingStock: e.target.value })} placeholder="0" />
                </div>
              )}
            </div>
            <div className="flex gap-3 mt-6">
              <button className="btn-primary flex-1" onClick={handleSubmit}>
                {editProduct ? "تحديث" : "إضافة"}
              </button>
              <button className="btn-danger flex-1" onClick={() => setShowModal(false)}>
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
