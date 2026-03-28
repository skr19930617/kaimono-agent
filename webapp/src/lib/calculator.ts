import type { Product, Inventory } from "./db";

const DEFAULT_INTERVAL_DAYS = 7;

export type ShoppingListItem = {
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

export function generateShoppingList(
  products: Product[],
  inventory: Inventory,
  days: number,
): ShoppingListItem[] {
  const list: ShoppingListItem[] = [];

  for (const product of products) {
    // Only include products purchased at least twice (have reliable interval data)
    // or products that are currently in inventory
    if (
      product.purchase_count < 2 &&
      !inventory[product.product_id]
    ) {
      continue;
    }

    const interval =
      product.avg_purchase_interval_days ?? DEFAULT_INTERVAL_DAYS;
    const neededTotal = Math.ceil(days / interval);
    const currentStock = inventory[product.product_id]?.quantity ?? 0;
    const toBuy = Math.max(0, neededTotal - currentStock);

    if (toBuy > 0) {
      list.push({
        product_id: product.product_id,
        display_name: product.display_name,
        category: product.category,
        brand: product.brand,
        raw_names: product.raw_names,
        current_stock: currentStock,
        needed_quantity: toBuy,
        estimated_price: product.avg_price
          ? product.avg_price * toBuy
          : null,
        avg_purchase_interval_days: product.avg_purchase_interval_days,
      });
    }
  }

  list.sort((a, b) => a.category.localeCompare(b.category));
  return list;
}
