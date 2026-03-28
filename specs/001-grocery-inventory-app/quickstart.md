# Quickstart: 001-grocery-inventory-app

## Prerequisites

- Python 3.x + pdfplumber (`pip install -r scripts/requirements.txt`)
- Node.js 22+ (`webapp/` 配下)

## PDF解析

```bash
# 1. data/ フォルダに領収書PDFを配置
# 2. スクリプト実行
cd /Users/sakurayuki/kaimono-agent
python3 scripts/parse_receipts.py
# → output/orders.json, items.json, product_master.json が生成される
```

## Webアプリ起動

```bash
cd webapp
npm install
npm run dev
# → http://localhost:3000 でアクセス
```

## 画面一覧

| Path | 画面 | 機能 |
|------|------|------|
| `/` | ダッシュボード | 統計・カテゴリ別在庫・Top10 |
| `/inventory` | 在庫管理 | 検索・フィルタ・在庫数+/- |
| `/shopping-list` | 買い物リスト | 期間選択・自動生成・チェック |
| `/history` | 注文履歴 | 過去の注文一覧 |

## データファイル

| File | 用途 | 読み書き |
|------|------|---------|
| `output/product_master.json` | 商品マスタ | 読み取り専用（スクリプト出力） |
| `output/orders.json` | 注文一覧 | 読み取り専用（スクリプト出力） |
| `output/items.json` | 全購入商品 | 読み取り専用（スクリプト出力） |
| `data/inventory.json` | 在庫データ | 読み書き（Webアプリ経由） |
