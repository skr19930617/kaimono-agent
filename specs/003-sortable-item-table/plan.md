# Implementation Plan: ソート可能な商品一覧テーブル

**Branch**: `003-sortable-item-table` | **Date**: 2026-03-29 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/003-sortable-item-table/spec.md`

## Summary

商品マスターデータ（product_master.json）をソート・ページネーション・フィルター・検索機能付きのテーブルで表示する新規「商品一覧」ページを作成する。既存のNext.js + MUIアプリケーションに新しいページとAPIルートを追加し、既存のコンポーネントパターンに準拠する。

## Technical Context

**Language/Version**: TypeScript 5.x（Next.js 16.2.1, React 19）
**Primary Dependencies**: MUI 7.3.9（Material UI）, MUI Icons 7.3.9, Emotion 11.x
**Storage**: JSONファイル（output/product_master.json）— 既存のファイルベースストレージ
**Testing**: 手動テスト（既存プロジェクトにテストフレームワークなし）
**Target Platform**: Webブラウザ（レスポンシブ対応: xs/sm/md/lg）
**Project Type**: Web application（Next.js App Router）
**Performance Goals**: ページ遷移・ソート・フィルター操作が1秒以内
**Constraints**: クライアントサイドでのソート・フィルター・検索（データ量が商品マスター規模なら十分対応可能）
**Scale/Scope**: 商品マスター数百〜数千件程度

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Constitution はまだテンプレート状態のため、プロジェクト固有のゲートなし。既存のコードパターンとアーキテクチャに準拠する方針で進める。

## Project Structure

### Documentation (this feature)

```text
specs/003-sortable-item-table/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
└── tasks.md             # Phase 2 output
```

### Source Code (repository root)

```text
webapp/src/app/
├── products/
│   └── page.tsx          # 新規: 商品一覧ページ
├── api/products/
│   └── route.ts          # 既存: GET /api/products（変更なし）
├── nav.tsx               # 既存: ナビゲーション（リンク追加）
└── lib/
    └── db.ts             # 既存: データ読み込み（変更なし）
```

**Structure Decision**: 既存のNext.js App Router構造に従い、`webapp/src/app/products/page.tsx` として新規ページを追加。既存の `/api/products` エンドポイントをそのまま利用する。ナビゲーション（`nav.tsx`）にリンクを追加。

## Complexity Tracking

該当なし（既存パターンに準拠したシンプルな機能追加）
