import { getInventory, saveInventory, type InventoryItem } from "@/lib/db";

export async function GET() {
  try {
    const inventory = await getInventory();
    return Response.json(inventory);
  } catch {
    return Response.json({ error: "Failed to load inventory" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { product_id, quantity } = body as {
      product_id: string;
      quantity: number;
    };

    if (!product_id || quantity == null) {
      return Response.json({ error: "product_id and quantity required" }, { status: 400 });
    }

    const inventory = await getInventory();

    const safeQuantity = Math.max(0, quantity);

    inventory[product_id] = {
      product_id,
      quantity: safeQuantity,
      updated_at: new Date().toISOString(),
    };

    await saveInventory(inventory);
    return Response.json(inventory);
  } catch {
    return Response.json({ error: "Failed to update inventory" }, { status: 500 });
  }
}
