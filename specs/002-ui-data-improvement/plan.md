# Implementation Plan: UI とデータ改善

**Branch**: `002-ui-data-improvement` | **Date**: 2026-03-28 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/002-ui-data-improvement/spec.md`

## Summary

MUI フレームワークへの全面移行 + MUI X Charts による買い物傾向統計ダッシュボードの構築。既存の Tailwind CSS を完全削除し、全ページを MUI コンポーネントで統一する。統計 API (Route Handler) でカテゴリ別・食材別・月別の購入データを集計し、ダッシュボードにグラフ表示する。

## Technical Context

**Language/Version**: TypeScript 5.x, Node.js
**Primary Dependencies**: Next.js 16.2 (App Router), React 19, MUI v6 (@mui/material), MUI X Charts (@mui/x-charts)
**Storage**: JSON ファイル (output/orders.json, output/items.json, output/product_master.json, data/inventory.json)
**Testing**: 手動テスト（テストフレームワーク未導入）
**Target Platform**: Web ブラウザ（モバイル対応）
**Project Type**: Web application (Next.js)
**Constraints**: フリー版 MUI X Charts のみ使用、'use client' コンポーネントで実装

## Project Structure

### Documentation (this feature)

```text
specs/002-ui-data-improvement/
├── spec.md              # Feature specification
├── plan.md              # This file
└── tasks.md             # Task list
```

### Source Code (repository root)

```text
webapp/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── products/route.ts        # 既存
│   │   │   ├── orders/route.ts          # 既存
│   │   │   ├── inventory/route.ts       # 既存
│   │   │   ├── shopping-list/route.ts   # 既存
│   │   │   └── stats/route.ts           # 新規: 統計集計 API
│   │   ├── page.tsx                     # 変更: MUI + グラフ表示
│   │   ├── layout.tsx                   # 変更: MUI ThemeProvider
│   │   ├── nav.tsx                      # 変更: MUI AppBar/Drawer
│   │   ├── history/page.tsx             # 変更: MUI 移行
│   │   ├── inventory/page.tsx           # 変更: MUI 移行
│   │   └── shopping-list/page.tsx       # 変更: MUI 移行
│   ├── components/                      # 新規: 共通コンポーネント
│   │   └── ThemeRegistry.tsx            # 新規: MUI + Next.js SSR 統合
│   └── lib/
│       ├── db.ts                        # 既存（変更なし）
│       ├── calculator.ts                # 既存（変更なし）
│       └── stats.ts                     # 新規: 統計集計ロジック
├── package.json                         # 変更: MUI 依存追加、Tailwind 削除
└── next.config.ts                       # 確認: 設定調整
```

**Structure Decision**: 既存の Next.js App Router 構造を維持。新規ファイルは stats API route、stats ロジック、ThemeRegistry のみ。

## Key Implementation Decisions

1. **MUI セットアップ**: ThemeRegistry コンポーネントで Emotion cache + ThemeProvider を管理。layout.tsx から利用。
2. **Tailwind 削除**: package.json から tailwindcss/postcss 関連を削除、globals.css をリセット、全ページの className を MUI sx prop に置換。
3. **統計 API**: `/api/stats` Route Handler で items.json + product_master.json を読み込み、カテゴリ別・食材別・月別の集計結果を返す。
4. **グラフ表示**: MUI X Charts の BarChart, PieChart, LineChart を使用。カテゴリクリックで useState によるフィルタリングでドリルダウン。
5. **移行順序**: MUI 基盤セットアップ → 統計 API → ダッシュボードグラフ → 既存ページ MUI 移行の順で実装。
