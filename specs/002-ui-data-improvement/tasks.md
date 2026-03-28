# Tasks: UI とデータ改善

**Input**: Design documents from `/specs/002-ui-data-improvement/`
**Prerequisites**: plan.md, spec.md

## Phase 1: Setup (MUI 基盤)

**Purpose**: MUI の導入と Tailwind CSS の削除

- [ ] T001 [US2] MUI パッケージインストール: `@mui/material @emotion/react @emotion/styled @mui/x-charts @mui/icons-material` を追加し、`tailwindcss postcss` 関連パッケージを削除 (`webapp/package.json`)
- [ ] T002 [US2] ThemeRegistry コンポーネント作成: Emotion cache + MUI ThemeProvider + CssBaseline を管理する 'use client' コンポーネント (`webapp/src/components/ThemeRegistry.tsx`)
- [ ] T003 [US2] layout.tsx を MUI 対応に更新: ThemeRegistry でラップ、Tailwind の import 削除、globals.css をリセット (`webapp/src/app/layout.tsx`, `webapp/src/app/globals.css`)
- [ ] T004 [US2] Tailwind 設定ファイル削除: `tailwind.config.ts`, `postcss.config.mjs` を削除、`next.config.ts` から Tailwind 関連設定を除去

**Checkpoint**: MUI テーマが適用され、アプリが起動する状態

---

## Phase 2: 統計集計 API (US3)

**Purpose**: ダッシュボードのグラフ表示に必要なデータ集計

- [ ] T005 [US3] 統計集計ロジック作成: items.json + product_master.json からカテゴリ別集計・食材別集計・月別集計を算出する関数 (`webapp/src/lib/stats.ts`)
- [ ] T006 [US3] 統計 API Route Handler 作成: GET /api/stats でカテゴリ別・食材別・月別統計を返す (`webapp/src/app/api/stats/route.ts`)

**Checkpoint**: `/api/stats` にアクセスして集計 JSON が返る

---

## Phase 3: User Story 1 - 買い物傾向統計ダッシュボード (Priority: P1)

**Goal**: カテゴリ別購入統計グラフ + ドリルダウン + 月別推移 + 購入頻度ランキングを1画面に表示

**Independent Test**: ダッシュボードにアクセスし、3種類のグラフが表示され、カテゴリクリックで食材詳細が見える

- [ ] T007 [US1] ダッシュボードページを MUI + グラフに全面書き換え: KPI カード (MUI Card)、カテゴリ別購入数量の棒グラフ (BarChart)、カテゴリクリックで食材別ドリルダウン表示 (`webapp/src/app/page.tsx`)
- [ ] T008 [US1] 月別購入傾向グラフ追加: カテゴリ別の月別購入金額推移を折れ線グラフ (LineChart) で表示 (`webapp/src/app/page.tsx`)
- [ ] T009 [US1] 購入頻度ランキング表示: よく買う食材のランキングを MUI Table または BarChart で表示 (`webapp/src/app/page.tsx`)

**Checkpoint**: ダッシュボードで統計グラフ3種 + ドリルダウンが動作する

---

## Phase 4: User Story 2 - 既存ページ MUI 移行 (Priority: P2)

**Goal**: 全ページの UI を MUI コンポーネントで統一

**Independent Test**: 全ページで MUI コンポーネントが使用され、既存機能が動作する

- [ ] T010 [US2] ナビゲーション MUI 移行: AppBar + Drawer に変更、レスポンシブ対応 (`webapp/src/app/nav.tsx`)
- [ ] T011 [P] [US2] 在庫管理ページ MUI 移行: テーブル → MUI Table、ボタン → MUI Button、フィルタ → MUI TextField/Select (`webapp/src/app/inventory/page.tsx`)
- [ ] T012 [P] [US2] 買い物リストページ MUI 移行: カード → MUI Card、ボタン → MUI Button、チェックボックス → MUI Checkbox (`webapp/src/app/shopping-list/page.tsx`)
- [ ] T013 [P] [US2] 購入履歴ページ MUI 移行: タブ → MUI Tabs、テーブル → MUI Table、KPI カード → MUI Card (`webapp/src/app/history/page.tsx`)

**Checkpoint**: 全ページが MUI コンポーネントで統一され、既存機能が正常動作

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: 最初に実行。MUI 基盤がないと他のフェーズに進めない
- **Phase 2 (統計 API)**: Phase 1 完了後。Phase 3 のグラフ表示に必要
- **Phase 3 (ダッシュボード)**: Phase 2 完了後。API データを使用してグラフ描画
- **Phase 4 (既存ページ移行)**: Phase 1 完了後に開始可能。Phase 3 と並行可能

### Parallel Opportunities

- T011, T012, T013 は互いに独立しており並行実行可能
- Phase 3 と Phase 4 は Phase 1 完了後に並行開始可能（ただし Phase 3 は Phase 2 に依存）

## Implementation Strategy

1. Phase 1 完了 → アプリ起動確認
2. Phase 2 完了 → API レスポンス確認
3. Phase 3 完了 → ダッシュボード動作確認 (MVP!)
4. Phase 4 完了 → 全ページ統一確認
