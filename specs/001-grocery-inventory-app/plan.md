# Implementation Plan: 買い物履歴PDF解析による在庫管理・買い物リスト自動生成

**Branch**: `001-grocery-inventory-app` | **Date**: 2026-03-28 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-grocery-inventory-app/spec.md`

## Summary

ライフネットスーパーの領収書PDFを解析して商品マスタを構築し、在庫管理と買い物リスト自動生成を行うWebアプリ。PDF解析はPython CLIスクリプト（pdfplumber）で行い、WebアプリはNext.js (App Router) + Tailwind CSSで構築。データはJSONファイルベースで永続化する。

## Technical Context

**Language/Version**: Python 3.x (PDF解析スクリプト), TypeScript 5.x (Webアプリ)
**Primary Dependencies**: pdfplumber (PDF解析), Next.js 16.2 (App Router), React 19, Tailwind CSS 4
**Storage**: JSONファイル (output/orders.json, output/items.json, output/product_master.json, data/inventory.json)
**Testing**: 手動テスト（単一ユーザー・個人プロジェクト）
**Target Platform**: Webブラウザ（デスクトップ + スマホ、レスポンシブ対応）
**Project Type**: Web application (フロントエンド + API routes) + CLI script
**Performance Goals**: 買い物リスト生成3秒以内、在庫更新1秒以内
**Constraints**: 単一ユーザー、認証なし、JSONファイルベース永続化
**Scale/Scope**: ~200商品、~40注文、4画面（ダッシュボード・在庫管理・買い物リスト・注文履歴）

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Constitution 未設定のためゲートなし。制約なしで進行。

## Project Structure

### Documentation (this feature)

```text
specs/001-grocery-inventory-app/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output (API routes)
└── tasks.md             # Phase 2 output (/speckit.tasks)
```

### Source Code (repository root)

```text
scripts/
├── parse_receipts.py    # PDF解析CLIスクリプト
└── requirements.txt     # Python依存

data/
├── *.pdf                # 領収書PDFファイル（~37件）
└── inventory.json       # 在庫データ永続化

output/
├── orders.json          # 注文一覧（スクリプト出力）
├── items.json           # 全購入商品（スクリプト出力）
└── product_master.json  # 商品マスタ（スクリプト出力）

webapp/
├── src/
│   ├── app/
│   │   ├── page.tsx              # ダッシュボード
│   │   ├── layout.tsx            # 共通レイアウト
│   │   ├── inventory/page.tsx    # 在庫管理
│   │   ├── shopping-list/page.tsx # 買い物リスト
│   │   ├── history/page.tsx      # 注文履歴
│   │   └── api/
│   │       ├── products/route.ts  # 商品マスタAPI
│   │       ├── inventory/route.ts # 在庫CRUD API
│   │       ├── shopping-list/route.ts # 買い物リスト生成API
│   │       └── orders/route.ts    # 注文一覧API
│   └── lib/
│       ├── db.ts                  # JSONファイル読み書き
│       └── calculator.ts          # 買い物リスト計算ロジック
└── package.json
```

**Structure Decision**: 既存のモノリポ構成を維持。scripts/ にPython CLIスクリプト、webapp/ にNext.jsアプリ。データはJSONファイルで output/ と data/ に分離（スクリプト出力 vs ユーザーデータ）。
