import { getProducts } from "./db";
import { readFile } from "node:fs/promises";
import path from "node:path";

export type CategoryStat = {
  category: string;
  totalQuantity: number;
  totalAmount: number;
  purchaseCount: number;
  productCount: number;
};

export type ProductStat = {
  productId: string;
  displayName: string;
  category: string;
  purchaseCount: number;
  totalQuantity: number;
  avgPrice: number | null;
  avgIntervalDays: number | null;
};

export type MonthlyTrend = {
  month: string; // YYYY-MM
  categories: Record<string, { amount: number; quantity: number }>;
};

export type StatsResponse = {
  categoryStats: CategoryStat[];
  productStats: ProductStat[];
  monthlyTrends: MonthlyTrend[];
};

export type Item = {
  date: string;
  category: string;
  quantity: number;
  total_price: number;
  product_name: string;
  canonical_key: string;
};

const ITEMS_PATH = path.join(process.cwd(), "..", "output", "items.json");

export async function computeStats(): Promise<StatsResponse> {
  const [products, items] = await Promise.all([
    getProducts(),
    readFile(ITEMS_PATH, "utf-8").then((c) => JSON.parse(c) as Item[]),
  ]);

  // Category stats from items
  const catMap = new Map<
    string,
    { totalQuantity: number; totalAmount: number; purchaseCount: number; products: Set<string> }
  >();
  for (const item of items) {
    const cat = item.category;
    if (!catMap.has(cat)) {
      catMap.set(cat, { totalQuantity: 0, totalAmount: 0, purchaseCount: 0, products: new Set() });
    }
    const s = catMap.get(cat)!;
    s.totalQuantity += item.quantity;
    s.totalAmount += item.total_price;
    s.purchaseCount += 1;
    s.products.add(item.canonical_key);
  }

  const categoryStats: CategoryStat[] = [...catMap.entries()]
    .map(([category, s]) => ({
      category,
      totalQuantity: s.totalQuantity,
      totalAmount: s.totalAmount,
      purchaseCount: s.purchaseCount,
      productCount: s.products.size,
    }))
    .sort((a, b) => b.totalAmount - a.totalAmount);

  // Product stats from product_master
  const productStats: ProductStat[] = products
    .map((p) => ({
      productId: p.product_id,
      displayName: p.display_name,
      category: p.category,
      purchaseCount: p.purchase_count,
      totalQuantity: p.total_quantity,
      avgPrice: p.avg_price,
      avgIntervalDays: p.avg_purchase_interval_days,
    }))
    .sort((a, b) => b.purchaseCount - a.purchaseCount);

  // Monthly trends from items
  const monthMap = new Map<string, Map<string, { amount: number; quantity: number }>>();
  for (const item of items) {
    const month = item.date.slice(0, 7); // YYYY-MM
    if (!monthMap.has(month)) {
      monthMap.set(month, new Map());
    }
    const cats = monthMap.get(month)!;
    if (!cats.has(item.category)) {
      cats.set(item.category, { amount: 0, quantity: 0 });
    }
    const c = cats.get(item.category)!;
    c.amount += item.total_price;
    c.quantity += item.quantity;
  }

  const monthlyTrends: MonthlyTrend[] = [...monthMap.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, cats]) => ({
      month,
      categories: Object.fromEntries(cats),
    }));

  return { categoryStats, productStats, monthlyTrends };
}
