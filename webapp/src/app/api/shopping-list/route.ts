import { getProducts, getInventory } from "@/lib/db";
import { generateShoppingList } from "@/lib/calculator";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const days = parseInt(searchParams.get("days") ?? "7", 10);

    if (isNaN(days) || days < 1) {
      return Response.json({ error: "Invalid days parameter" }, { status: 400 });
    }

    const [products, inventory] = await Promise.all([
      getProducts(),
      getInventory(),
    ]);

    const list = generateShoppingList(products, inventory, days);

    const totalEstimated = list.reduce(
      (sum, item) => sum + (item.estimated_price ?? 0),
      0,
    );

    return Response.json({
      days,
      items: list,
      total_items: list.length,
      total_estimated_price: Math.round(totalEstimated),
    });
  } catch {
    return Response.json(
      { error: "Failed to generate shopping list" },
      { status: 500 },
    );
  }
}
