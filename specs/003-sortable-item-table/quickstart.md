# Quickstart: ソート可能な商品一覧テーブル

## Prerequisites

- Node.js (webapp の依存関係がインストール済み)
- `output/product_master.json` が存在すること

## Development

```bash
cd webapp
npm run dev
```

ブラウザで http://localhost:3000/products にアクセス

## 新規ファイル

- `webapp/src/app/products/page.tsx` — 商品一覧ページ

## 変更ファイル

- `webapp/src/app/nav.tsx` — ナビゲーションに「商品一覧」リンク追加

## API

既存の `GET /api/products` をそのまま使用。変更不要。

## テスト確認ポイント

1. ナビゲーションに「商品一覧」リンクが表示される
2. 商品一覧ページで全商品がテーブル表示される
3. カラムヘッダーをクリックしてソートが切り替わる
4. ページネーションでページ移動・件数変更ができる
5. カテゴリフィルターで絞り込みができる
6. テキスト検索でリアルタイム検索ができる
7. 検索・フィルター・ソートの組み合わせが正しく動作する
8. リセットボタンで全条件がクリアされる
