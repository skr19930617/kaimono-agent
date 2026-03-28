# Data Model: ソート可能な商品一覧テーブル

## Entities

### Product（既存 — product_master.json）

既存のProduct型をそのまま使用。新規エンティティの追加なし。

| Field | Type | Nullable | 表示カラム | ソート対象 |
|-------|------|----------|-----------|-----------|
| product_id | string | No | No | No |
| display_name | string | No | Yes（商品名） | Yes |
| brand | string | Yes | Yes（ブランド） | Yes（null末尾） |
| category | string | No | Yes（カテゴリ） | Yes |
| typical_weight | string | Yes | No | No |
| raw_names | string[] | No | No | No |
| purchase_count | number | No | Yes（購入回数） | Yes |
| total_quantity | number | No | No | No |
| first_purchased | string | Yes | No | No |
| last_purchased | string | Yes | Yes（最終購入日） | Yes（null末尾） |
| avg_price | number | Yes | Yes（平均価格） | Yes（null末尾） |
| min_price | number | Yes | No | No |
| max_price | number | Yes | No | No |
| avg_purchase_interval_days | number | Yes | No | No |

### Category（派生 — Productのcategoryフィールドから抽出）

フィルター用のカテゴリリストはProductデータから動的に抽出する。別途のエンティティ定義は不要。

## State Model（クライアントサイド）

テーブルの状態はReact stateで管理する:

| State | Type | Default | Description |
|-------|------|---------|-------------|
| searchQuery | string | "" | テキスト検索クエリ |
| categoryFilter | string | "" | 選択中のカテゴリ（空＝全件） |
| sortField | keyof Product | "purchase_count" | ソート対象カラム |
| sortDirection | "asc" \| "desc" | "desc" | ソート方向 |
| page | number | 0 | 現在のページ（0始まり） |
| rowsPerPage | number | 25 | 1ページあたりの表示件数 |

### State Transition Rules

- searchQuery変更 → page = 0にリセット
- categoryFilter変更 → page = 0にリセット
- sortField/sortDirection変更 → page = 0にリセット
- rowsPerPage変更 → page = 0にリセット

### Data Processing Pipeline

1. 全商品データ取得（API: GET /api/products）
2. テキスト検索でフィルタリング（display_name, brand, category を対象）
3. カテゴリフィルターで絞り込み
4. ソート適用（null値は末尾固定）
5. ページネーション（slice）
6. テーブルに表示
