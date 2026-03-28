"use client";

import { useEffect, useState, useCallback } from "react";

type Product = {
  product_id: string;
  display_name: string;
  category: string;
  brand: string | null;
  purchase_count: number;
  avg_price: number | null;
  raw_names: string[];
};

type Inventory = Record<string, { product_id: string; quantity: number; updated_at: string }>;

export default function InventoryPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [inventory, setInventory] = useState<Inventory>({});
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [showStockOnly, setShowStockOnly] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch("/api/products").then((r) => r.json()),
      fetch("/api/inventory").then((r) => r.json()),
    ]).then(([p, inv]) => {
      setProducts(p);
      setInventory(inv);
    });
  }, []);

  const updateQuantity = useCallback(
    async (productId: string, quantity: number) => {
      const res = await fetch("/api/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product_id: productId, quantity }),
      });
      const updated = await res.json();
      setInventory(updated);
    },
    [],
  );

  const categories = [...new Set(products.map((p) => p.category))].sort();

  const filtered = products.filter((p) => {
    if (categoryFilter !== "all" && p.category !== categoryFilter) return false;
    if (showStockOnly && !(inventory[p.product_id]?.quantity > 0)) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        p.display_name.toLowerCase().includes(q) ||
        p.raw_names.some((r) => r.toLowerCase().includes(q)) ||
        (p.brand && p.brand.toLowerCase().includes(q))
      );
    }
    return true;
  });

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">在庫管理</h2>

      <div className="flex flex-wrap gap-3 items-center">
        <input
          type="text"
          placeholder="商品を検索..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full sm:w-64"
        />
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
        >
          <option value="all">全カテゴリ</option>
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={showStockOnly}
            onChange={(e) => setShowStockOnly(e.target.checked)}
          />
          在庫ありのみ
        </label>
        <span className="text-sm text-gray-500">{filtered.length} 品目</span>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left px-3 sm:px-4 py-2">商品名</th>
              <th className="text-left px-4 py-2 w-24 hidden sm:table-cell">カテゴリ</th>
              <th className="text-center px-4 py-2 w-20 hidden md:table-cell">購入回数</th>
              <th className="text-center px-3 sm:px-4 py-2 w-28 sm:w-32">在庫数</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => {
              const qty = inventory[p.product_id]?.quantity ?? 0;
              return (
                <tr key={p.product_id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="px-3 sm:px-4 py-2">
                    <div className="font-medium">{p.display_name}</div>
                    <div className="flex gap-2 text-xs text-gray-400">
                      {p.brand && <span>{p.brand}</span>}
                      <span className="sm:hidden">{p.category}</span>
                    </div>
                  </td>
                  <td className="px-4 py-2 text-xs text-gray-500 hidden sm:table-cell">{p.category}</td>
                  <td className="px-4 py-2 text-center text-gray-500 hidden md:table-cell">{p.purchase_count}</td>
                  <td className="px-3 sm:px-4 py-2">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => updateQuantity(p.product_id, Math.max(0, qty - 1))}
                        className="w-8 h-8 sm:w-7 sm:h-7 rounded bg-gray-200 hover:bg-gray-300 text-sm font-bold active:bg-gray-400"
                      >
                        -
                      </button>
                      <span className="w-8 text-center font-mono">{qty}</span>
                      <button
                        onClick={() => updateQuantity(p.product_id, qty + 1)}
                        className="w-8 h-8 sm:w-7 sm:h-7 rounded bg-blue-100 hover:bg-blue-200 text-blue-700 text-sm font-bold active:bg-blue-300"
                      >
                        +
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
