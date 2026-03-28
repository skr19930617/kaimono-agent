"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Product = {
  product_id: string;
  display_name: string;
  category: string;
  purchase_count: number;
  avg_price: number | null;
  avg_purchase_interval_days: number | null;
};

export default function Dashboard() {
  const [products, setProducts] = useState<Product[]>([]);
  const [inventory, setInventory] = useState<Record<string, { quantity: number }>>({});

  useEffect(() => {
    Promise.all([
      fetch("/api/products").then((r) => r.json()),
      fetch("/api/inventory").then((r) => r.json()),
    ]).then(([p, inv]) => {
      setProducts(p);
      setInventory(inv);
    });
  }, []);

  const categories = [...new Set(products.map((p) => p.category))].sort();
  const categoryStats = categories.map((cat) => {
    const items = products.filter((p) => p.category === cat);
    const inStock = items.filter((p) => inventory[p.product_id]?.quantity > 0).length;
    return { category: cat, total: items.length, inStock };
  });

  const inventoryCount = Object.values(inventory).filter((v) => v.quantity > 0).length;
  const topProducts = [...products].slice(0, 10);

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">ダッシュボード</h2>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <div className="text-sm text-gray-500">登録商品数</div>
          <div className="text-3xl font-bold">{products.length}</div>
        </div>
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <div className="text-sm text-gray-500">在庫登録数</div>
          <div className="text-3xl font-bold">{inventoryCount}</div>
        </div>
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <div className="text-sm text-gray-500">カテゴリ数</div>
          <div className="text-3xl font-bold">{categories.length}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <h3 className="font-bold mb-3">カテゴリ別 在庫状況</h3>
          <div className="space-y-2">
            {categoryStats.map((s) => (
              <div key={s.category} className="flex items-center justify-between text-sm">
                <span>{s.category}</span>
                <span className="text-gray-500">
                  {s.inStock} / {s.total} 品目
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <h3 className="font-bold mb-3">よく買う商品 Top 10</h3>
          <div className="space-y-2">
            {topProducts.map((p) => (
              <div key={p.product_id} className="flex items-center justify-between text-sm">
                <span className="truncate mr-2">{p.display_name}</span>
                <span className="text-gray-500 whitespace-nowrap">{p.purchase_count}回</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
        <Link
          href="/inventory"
          className="bg-blue-600 text-white px-4 py-3 sm:py-2 rounded-lg hover:bg-blue-700 active:bg-blue-800 text-sm text-center"
        >
          在庫を管理する
        </Link>
        <Link
          href="/shopping-list"
          className="bg-green-600 text-white px-4 py-3 sm:py-2 rounded-lg hover:bg-green-700 active:bg-green-800 text-sm text-center"
        >
          買い物リストを作成
        </Link>
      </div>
    </div>
  );
}
