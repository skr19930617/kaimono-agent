# API Routes Contract

## GET /api/products

商品マスタ一覧を返す。

**Response**: `Product[]` (購入回数降順)

```json
[
  {
    "product_id": "豊富牛乳 サロベツ牛乳1000ml",
    "display_name": "サロベツ牛乳1000ml",
    "brand": "豊富牛乳",
    "category": "乳製品",
    "typical_weight": "1000ml",
    "raw_names": ["豊富牛乳サロベツ牛乳1000ml[外税8%]"],
    "purchase_count": 19,
    "total_quantity": 37,
    "first_purchased": "2025-01-09",
    "last_purchased": "2026-03-20",
    "avg_price": 486,
    "min_price": 248,
    "max_price": 744,
    "avg_purchase_interval_days": 24.2
  }
]
```

## GET /api/inventory

在庫データ全体を返す。

**Response**: `Record<string, InventoryItem>`

```json
{
  "豊富牛乳 サロベツ牛乳1000ml": {
    "product_id": "豊富牛乳 サロベツ牛乳1000ml",
    "quantity": 2,
    "updated_at": "2026-03-28T10:00:00.000Z"
  }
}
```

## POST /api/inventory

在庫を更新する。

**Request Body**:
```json
{
  "product_id": "豊富牛乳 サロベツ牛乳1000ml",
  "quantity": 2
}
```

**Response**: 更新後の在庫データ全体 `Record<string, InventoryItem>`

**制約**: quantity < 0 の場合は 0 に切り上げ。

## GET /api/shopping-list?days={number}

指定日数分の買い物リストを生成する。

**Query Parameters**:
- `days`: number (3, 5, 7, 10, 14)

**Response**:
```json
{
  "days": 7,
  "items": [
    {
      "product_id": "サニーレタス1株",
      "display_name": "サニーレタス1株",
      "category": "野菜",
      "brand": null,
      "raw_names": ["[兵庫県産]サニーレタス1株[外税8%]"],
      "current_stock": 0,
      "needed_quantity": 1,
      "estimated_price": 186,
      "avg_purchase_interval_days": 35.0
    }
  ],
  "total_items": 15,
  "total_estimated_price": 5200
}
```

## GET /api/orders

注文一覧を返す。

**Response**: `Order[]`

```json
[
  {
    "order_id": "067075083871",
    "date": "2025-02-26",
    "store": "ライフネットスーパー宝ヶ池店",
    "subtotal": 9268,
    "discount": 0,
    "total": 9268,
    "payment_method": "クレジットカード",
    "source_file": "067075083871.pdf",
    "delivery_fee": 0,
    "item_count": 20
  }
]
```
