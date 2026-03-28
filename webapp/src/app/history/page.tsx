"use client";

import { useEffect, useState } from "react";

type Order = {
  order_id: string;
  date: string;
  total: number;
  discount: number;
  delivery_fee: number;
  item_count: number;
};

type Product = {
  product_id: string;
  display_name: string;
  category: string;
  purchase_count: number;
  avg_price: number | null;
  avg_purchase_interval_days: number | null;
  first_purchased: string | null;
  last_purchased: string | null;
  raw_names: string[];
};

export default function HistoryPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [tab, setTab] = useState<"orders" | "products">("orders");

  useEffect(() => {
    fetch("/api/products")
      .then((r) => r.json())
      .then(setProducts);
  }, []);

  useEffect(() => {
    fetch("/api/orders")
      .then((r) => r.json())
      .then((o) => setOrders(o.sort((a: Order, b: Order) => b.date.localeCompare(a.date))));
  }, []);

  const totalSpent = orders.reduce((s, o) => s + o.total, 0);
  const avgPerOrder = orders.length ? Math.round(totalSpent / orders.length) : 0;

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">購入履歴</h2>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <div className="text-sm text-gray-500">総注文数</div>
          <div className="text-3xl font-bold">{orders.length}</div>
        </div>
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <div className="text-sm text-gray-500">総支出</div>
          <div className="text-3xl font-bold">¥{totalSpent.toLocaleString()}</div>
        </div>
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <div className="text-sm text-gray-500">平均注文額</div>
          <div className="text-3xl font-bold">¥{avgPerOrder.toLocaleString()}</div>
        </div>
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => setTab("orders")}
          className={`px-4 py-2 rounded-lg text-sm ${
            tab === "orders"
              ? "bg-blue-600 text-white"
              : "bg-gray-200 text-gray-700 hover:bg-gray-300"
          }`}
        >
          注文一覧
        </button>
        <button
          onClick={() => setTab("products")}
          className={`px-4 py-2 rounded-lg text-sm ${
            tab === "products"
              ? "bg-blue-600 text-white"
              : "bg-gray-200 text-gray-700 hover:bg-gray-300"
          }`}
        >
          商品別頻度
        </button>
      </div>

      {tab === "orders" && (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-3 sm:px-4 py-2">日付</th>
                <th className="text-left px-4 py-2 hidden sm:table-cell">注文番号</th>
                <th className="text-center px-3 sm:px-4 py-2">品目数</th>
                <th className="text-right px-3 sm:px-4 py-2">合計</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.order_id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="px-3 sm:px-4 py-2">{o.date}</td>
                  <td className="px-4 py-2 font-mono text-xs text-gray-500 hidden sm:table-cell">{o.order_id}</td>
                  <td className="px-3 sm:px-4 py-2 text-center">{o.item_count}</td>
                  <td className="px-3 sm:px-4 py-2 text-right">¥{o.total.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "products" && (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-3 sm:px-4 py-2">商品名</th>
                <th className="text-left px-4 py-2 w-24 hidden sm:table-cell">カテゴリ</th>
                <th className="text-center px-3 sm:px-4 py-2 w-16">回数</th>
                <th className="text-right px-3 sm:px-4 py-2 w-20 hidden sm:table-cell">平均価格</th>
                <th className="text-right px-4 py-2 w-24 hidden md:table-cell">購入間隔</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.product_id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="px-3 sm:px-4 py-2">
                    <div className="font-medium">{p.display_name}</div>
                    <div className="text-xs text-gray-400">
                      <span className="sm:hidden">{p.category}</span>
                    </div>
                  </td>
                  <td className="px-4 py-2 text-xs text-gray-500 hidden sm:table-cell">{p.category}</td>
                  <td className="px-3 sm:px-4 py-2 text-center">{p.purchase_count}</td>
                  <td className="px-3 sm:px-4 py-2 text-right hidden sm:table-cell">
                    {p.avg_price ? `¥${p.avg_price.toLocaleString()}` : "-"}
                  </td>
                  <td className="px-4 py-2 text-right text-gray-500 hidden md:table-cell">
                    {p.avg_purchase_interval_days
                      ? `${p.avg_purchase_interval_days}日`
                      : "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
