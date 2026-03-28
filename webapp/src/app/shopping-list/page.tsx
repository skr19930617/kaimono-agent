"use client";

import { useEffect, useState } from "react";

type ShoppingItem = {
  product_id: string;
  display_name: string;
  category: string;
  brand: string | null;
  raw_names: string[];
  current_stock: number;
  needed_quantity: number;
  estimated_price: number | null;
  avg_purchase_interval_days: number | null;
};

type ShoppingList = {
  days: number;
  items: ShoppingItem[];
  total_items: number;
  total_estimated_price: number;
};

export default function ShoppingListPage() {
  const [days, setDays] = useState(7);
  const [list, setList] = useState<ShoppingList | null>(null);
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);

  const fetchList = async (d: number) => {
    setLoading(true);
    const res = await fetch(`/api/shopping-list?days=${d}`);
    const data = await res.json();
    setList(data);
    setChecked(new Set());
    setLoading(false);
  };

  useEffect(() => {
    fetchList(days);
  }, []);

  const toggleCheck = (id: string) => {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const grouped = list?.items.reduce(
    (acc, item) => {
      if (!acc[item.category]) acc[item.category] = [];
      acc[item.category].push(item);
      return acc;
    },
    {} as Record<string, ShoppingItem[]>,
  );

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">買い物リスト</h2>

      <div className="flex flex-wrap items-center gap-3">
        <label className="text-sm font-medium">期間:</label>
        <select
          value={days}
          onChange={(e) => setDays(Number(e.target.value))}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
        >
          <option value={3}>3日分</option>
          <option value={5}>5日分</option>
          <option value={7}>7日分</option>
          <option value={10}>10日分</option>
          <option value={14}>14日分</option>
        </select>
        <button
          onClick={() => fetchList(days)}
          className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 text-sm active:bg-green-800"
        >
          リスト生成
        </button>
        {list && (
          <span className="text-sm text-gray-500">
            {list.total_items} 品目 / 推定 ¥{list.total_estimated_price.toLocaleString()}
          </span>
        )}
      </div>

      {loading && <div className="text-gray-500">生成中...</div>}

      {grouped && (
        <div className="space-y-4">
          {Object.entries(grouped)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([category, items]) => (
              <div key={category} className="bg-white rounded-lg border border-gray-200">
                <div className="bg-gray-50 px-4 py-2 border-b border-gray-200 font-bold text-sm">
                  {category}
                  <span className="text-gray-400 font-normal ml-2">
                    ({items.length}品目)
                  </span>
                </div>
                <div className="divide-y divide-gray-100">
                  {items.map((item) => (
                    <div
                      key={item.product_id}
                      className={`px-3 sm:px-4 py-3 flex items-center gap-3 ${
                        checked.has(item.product_id) ? "bg-green-50 opacity-60" : ""
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked.has(item.product_id)}
                        onChange={() => toggleCheck(item.product_id)}
                        className="w-5 h-5 sm:w-4 sm:h-4 shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div
                          className={`font-medium text-sm ${
                            checked.has(item.product_id) ? "line-through" : ""
                          }`}
                        >
                          {item.display_name}
                        </div>
                        <div className="text-xs text-gray-400 truncate">
                          {item.raw_names[0]}
                        </div>
                      </div>
                      <div className="text-right whitespace-nowrap">
                        <div className="text-sm font-mono">
                          x{item.needed_quantity}
                        </div>
                        {item.estimated_price && (
                          <div className="text-xs text-gray-400">
                            ~¥{item.estimated_price.toLocaleString()}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
        </div>
      )}

      {list && list.items.length === 0 && (
        <div className="text-gray-500 text-center py-8">
          在庫が十分です。買い足す必要はありません。
        </div>
      )}
    </div>
  );
}
