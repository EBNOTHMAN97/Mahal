"use client";
import { useState } from "react";
import { Search, Package, AlertTriangle } from "lucide-react";

export default function InquiryPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSearch = async () => {
    if (!query.trim()) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/products?search=${encodeURIComponent(query)}`);
      const data = await res.json();
      setResults(data);
      setSearched(true);
    } finally {
      setLoading(false);
    }
  };

  const fmt = (n: any) => parseFloat(String(n || 0)).toLocaleString("ar-EG", { minimumFractionDigits: 2 });
  const isLow = (p: any) => parseFloat(p.quantity) <= parseFloat(p.minQuantity);

  return (
    <div className="space-y-6 fade-in">
      <div>
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Search size={22} className="text-blue-400" />
          استعلام عن منتج
        </h2>
        <p className="text-slate-400 text-sm mt-1">ابحث عن سعر البيع والكمية المتاحة</p>
      </div>

      {/* Search Box */}
      <div className="card-dark p-8">
        <div className="max-w-lg mx-auto">
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-blue-900/40 rounded-full flex items-center justify-center mx-auto mb-3">
              <Package size={28} className="text-blue-400" />
            </div>
            <p className="text-slate-300">أدخل اسم المنتج أو جزء منه</p>
          </div>
          <div className="flex gap-3">
            <input
              className="input-dark flex-1 text-lg"
              value={query}
              onChange={e => setQuery(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleSearch()}
              placeholder="اسم المنتج..."
              autoFocus
            />
            <button className="btn-primary px-6" onClick={handleSearch} disabled={loading}>
              {loading ? "..." : <Search size={18} />}
            </button>
          </div>
        </div>
      </div>

      {/* Results */}
      {searched && (
        <div>
          {results.length === 0 ? (
            <div className="card-dark p-10 text-center">
              <Package size={40} className="text-slate-600 mx-auto mb-3" />
              <p className="text-slate-400">لا توجد نتائج لـ "{query}"</p>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-slate-400 text-sm">نتائج البحث: {results.length} منتج</p>
              {results.map((p: any) => (
                <div key={p.id} className="card-dark p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-white text-lg font-bold">{p.name}</div>
                      <div className="text-slate-400 text-sm">{p.unit}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-3xl font-bold text-amber-400">{fmt(p.sellPrice)}</div>
                      <div className="text-slate-400 text-sm">سعر البيع (ج.م)</div>
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t border-slate-700 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {isLow(p) ? (
                        <AlertTriangle size={16} className="text-amber-400" />
                      ) : (
                        <Package size={16} className="text-green-400" />
                      )}
                      <span className={`font-bold ${isLow(p) ? "text-amber-400" : "text-green-400"}`}>
                        {parseFloat(p.quantity).toLocaleString()} {p.unit}
                      </span>
                      <span className="text-slate-400 text-sm">متاح</span>
                    </div>
                    {isLow(p) && (
                      <span className="badge-warning flex items-center gap-1">
                        <AlertTriangle size={10} />
                        كمية منخفضة
                      </span>
                    )}
                    {!isLow(p) && <span className="badge-success">متوفر</span>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
