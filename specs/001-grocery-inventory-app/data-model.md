# Data Model: 001-grocery-inventory-app

**Date**: 2026-03-28

## Entities

### Order（注文）
ライフネットスーパーの1回の注文。

| Field | Type | Description |
|-------|------|-------------|
| order_id | string | 注文番号（一意キー） |
| date | string (YYYY-MM-DD) | 注文日 |
| store | string | 店舗名 |
| subtotal | number | 小計（税込） |
| discount | number | 値引き額（0以上） |
| total | number | 合計金額 |
| delivery_fee | number | 配達料 |
| item_count | number | 商品品目数 |
| payment_method | string | 支払い方法 |
| source_file | string | 元PDFファイル名 |

**Storage**: `output/orders.json`（配列、読み取り専用）
**Identity**: `order_id` で一意。重複PDFは解析時にスキップ。

### Item（購入商品）
注文に含まれる個別商品の購入記録。

| Field | Type | Description |
|-------|------|-------------|
| order_id | string | 所属注文の注文番号 |
| date | string (YYYY-MM-DD) | 購入日 |
| raw_name | string | PDFに記載された元の商品名 |
| product_name | string | 正規化後の商品名 |
| brand | string \| null | ブランド名 |
| origin | string \| null | 産地 |
| weight_or_size | string \| null | 重量/サイズ |
| tax_rate | string \| null | 税率表示 |
| category | string | カテゴリ名 |
| canonical_key | string | 名寄せキー（Product.product_idに対応） |
| quantity | number \| null | 数量 |
| total_price | number \| null | 合計価格 |
| item_type | string | "product" \| "delivery_fee" \| "bundle_discount" \| "bundle_child" |

**Storage**: `output/items.json`（配列、読み取り専用）
**Relationship**: `order_id` → Order, `canonical_key` → Product.product_id

### Product（商品マスタ）
名寄せ後のユニーク商品と購入統計。

| Field | Type | Description |
|-------|------|-------------|
| product_id | string | 名寄せキー（一意） |
| display_name | string | 表示用商品名 |
| brand | string \| null | ブランド名 |
| category | string | カテゴリ名 |
| typical_weight | string \| null | 代表的な重量/サイズ |
| raw_names | string[] | 元の商品名バリエーション全て |
| purchase_count | number | 購入回数（ユニーク日数） |
| total_quantity | number | 累計購入数量 |
| first_purchased | string \| null | 初回購入日 |
| last_purchased | string \| null | 最終購入日 |
| avg_price | number \| null | 平均価格 |
| min_price | number \| null | 最低価格 |
| max_price | number \| null | 最高価格 |
| avg_purchase_interval_days | number \| null | 平均購入間隔（日） |

**Storage**: `output/product_master.json`（配列、購入回数降順、読み取り専用）
**Identity**: `product_id`（canonical_key）で一意。
**Naming rule**: 産地を無視して統合。raw_names に全バリエーション保持。

### InventoryItem（在庫）
商品ごとの現在の在庫数。

| Field | Type | Description |
|-------|------|-------------|
| product_id | string | 商品マスタのproduct_id |
| quantity | number | 在庫数（0以上） |
| updated_at | string (ISO8601) | 最終更新日時 |

**Storage**: `data/inventory.json`（product_idをキーとするオブジェクト、読み書き可能）
**Relationship**: `product_id` → Product.product_id
**Constraint**: quantity >= 0

## Relationships

```
Order 1───N Item
Product 1───N Item (via canonical_key = product_id)
Product 1───0..1 InventoryItem (via product_id)
```

## Categories（固定リスト）

配達料, 日用品, 米・穀類, 卵, 乳製品, 豆腐・大豆製品, 肉類, 魚介類, 冷凍食品, 野菜, 果物, パン, 麺類, インスタント・レトルト, 調味料, 飲料, お菓子, 加工食品, その他

## State Transitions

在庫のみ状態変化あり:
- 初期状態: 在庫レコードなし（quantity = 0として扱う）
- 更新: ユーザーが+/-で quantity を変更 → updated_at を更新
- 制約: quantity は0未満にならない
