import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const DATA_DIR = path.join(process.cwd(), "..", "output");
const INVENTORY_PATH = path.join(process.cwd(), "..", "data", "inventory.json");

export type Product = {
  product_id: string;
  display_name: string;
  brand: string | null;
  category: string;
  typical_weight: string | null;
  raw_names: string[];
  purchase_count: number;
  total_quantity: number;
  first_purchased: string | null;
  last_purchased: string | null;
  avg_price: number | null;
  min_price: number | null;
  max_price: number | null;
  avg_purchase_interval_days: number | null;
};

export type Order = {
  order_id: string;
  source_file: string;
  date: string;
  store: string;
  subtotal: number;
  discount: number;
  total: number;
  delivery_fee: number;
  item_count: number;
  payment_method: string;
};

export type InventoryItem = {
  product_id: string;
  quantity: number;
  updated_at: string;
};

export type Inventory = Record<string, InventoryItem>;

async function readJson<T>(filePath: string): Promise<T> {
  const content = await readFile(filePath, "utf-8");
  return JSON.parse(content) as T;
}

export async function getProducts(): Promise<Product[]> {
  return readJson<Product[]>(path.join(DATA_DIR, "product_master.json"));
}

export async function getOrders(): Promise<Order[]> {
  return readJson<Order[]>(path.join(DATA_DIR, "orders.json"));
}

export async function getItems(): Promise<Record<string, unknown>[]> {
  return readJson<Record<string, unknown>[]>(path.join(DATA_DIR, "items.json"));
}

export async function getInventory(): Promise<Inventory> {
  try {
    return await readJson<Inventory>(INVENTORY_PATH);
  } catch {
    return {};
  }
}

export async function saveInventory(inventory: Inventory): Promise<void> {
  await writeFile(INVENTORY_PATH, JSON.stringify(inventory, null, 2), "utf-8");
}
