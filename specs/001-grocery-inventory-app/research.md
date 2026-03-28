# Research: 001-grocery-inventory-app

**Date**: 2026-03-28

## 技術スタック（既存・確定済み）

### Decision: PDF解析はPython + pdfplumber
- **Rationale**: 既に実装済み。37件のPDFを正常に解析でき、商品名正規化・名寄せ・カテゴリ分類が動作している。
- **Alternatives considered**: なし（既存実装を活用）

### Decision: WebアプリはNext.js 16 (App Router) + React 19 + Tailwind CSS 4
- **Rationale**: 既に実装済み。API Routes でサーバーサイドのJSON読み書きが可能で、フロントエンドとバックエンドを1プロジェクトで管理できる。
- **Alternatives considered**: なし（既存実装を活用）

### Decision: JSONファイルベース永続化
- **Rationale**: 単一ユーザー・~200商品の小規模データ。DBは過剰。output/ はスクリプト出力（読み取り専用）、data/inventory.json はユーザーデータ（読み書き）。
- **Alternatives considered**: SQLite → 不要な複雑さ。

### Decision: レスポンシブ対応（Tailwind CSS）
- **Rationale**: 買い物リストは外出先（スマホ）で確認する想定。Tailwind CSSのレスポンシブユーティリティで対応。
- **Alternatives considered**: PWA → スコープ外（将来検討可能）

## データフロー

```
[PDF files in data/]
    ↓ scripts/parse_receipts.py
[output/orders.json, items.json, product_master.json]
    ↓ webapp API routes (read-only)
[webapp UI: Dashboard, Inventory, Shopping List, History]
    ↓↑ webapp API routes (read-write)
[data/inventory.json]
```

## 未解決事項

なし。全技術選定は既存実装に基づき確定済み。
