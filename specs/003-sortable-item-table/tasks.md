# Tasks: ソート可能な商品一覧テーブル

**Input**: Design documents from `/specs/003-sortable-item-table/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, quickstart.md

**Tests**: テストフレームワーク未導入のため、テストタスクは含まない。手動テストで検証。

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup

**Purpose**: ナビゲーション更新と商品一覧ページの骨格作成

- [x] T001 ナビゲーションに「商品一覧」リンクを追加する in webapp/src/app/nav.tsx
- [x] T002 商品一覧ページの骨格を作成する（"use client"、データfetch、ローディング表示）in webapp/src/app/products/page.tsx

**Checkpoint**: /products にアクセスすると空のページが表示され、ナビゲーションからリンクできる

---

## Phase 2: User Story 1 - 商品一覧の閲覧とソート (Priority: P1) 🎯 MVP

**Goal**: 商品マスターデータをテーブル形式で一覧表示し、任意のカラムでソート可能にする

**Independent Test**: 商品一覧ページを開き、カラムヘッダーをクリックしてソート順が切り替わることを確認する

### Implementation for User Story 1

- [x] T003 [US1] 商品データをテーブル形式で表示する（6カラム: 商品名、カテゴリ、ブランド、購入回数、平均価格、最終購入日）in webapp/src/app/products/page.tsx
- [x] T004 [US1] カラムヘッダーにソート機能を実装する（TableSortLabel使用、昇順/降順切り替え、デフォルト: 購入回数降順）in webapp/src/app/products/page.tsx
- [x] T005 [US1] null値のソート処理を実装する（null/undefinedは常に末尾に配置）in webapp/src/app/products/page.tsx

**Checkpoint**: 商品一覧がテーブルで表示され、任意のカラムでソートできる。null値は末尾に表示される。

---

## Phase 3: User Story 2 - ページネーション (Priority: P1)

**Goal**: テーブルにページネーションを追加し、大量データを効率的にナビゲート可能にする

**Independent Test**: テーブル下部のページネーションコントロールでページ移動・件数変更ができる

### Implementation for User Story 2

- [x] T006 [US2] ページネーションを実装する（TablePagination使用、10/25/50/100件、デフォルト25件）in webapp/src/app/products/page.tsx
- [x] T007 [US2] ソート変更時にページ1へリセットするロジックを追加する in webapp/src/app/products/page.tsx

**Checkpoint**: ページネーションでページ移動・件数変更ができ、ソート変更でページ1にリセットされる。

---

## Phase 4: User Story 3 - カテゴリフィルタリング (Priority: P2)

**Goal**: カテゴリフィルターで商品を絞り込み可能にする

**Independent Test**: カテゴリフィルターを選択し、該当カテゴリの商品のみがテーブルに表示される

### Implementation for User Story 3

- [x] T008 [US3] カテゴリフィルター（Select/ドロップダウン）を実装する。カテゴリ一覧はデータから動的に抽出する in webapp/src/app/products/page.tsx
- [x] T009 [US3] フィルター変更時にページ1へリセットするロジックを追加する in webapp/src/app/products/page.tsx
- [x] T010 [US3] フィルター結果件数の表示を追加する in webapp/src/app/products/page.tsx

**Checkpoint**: カテゴリで絞り込みでき、結果件数が表示され、フィルター変更でページ1にリセットされる。

---

## Phase 5: User Story 4 - テキスト検索 (Priority: P2)

**Goal**: テキスト検索で商品名・ブランド名・カテゴリから検索可能にする

**Independent Test**: 検索ボックスにキーワードを入力し、該当する商品のみがリアルタイムで表示される

### Implementation for User Story 4

- [x] T011 [US4] テキスト検索ボックスを実装する（TextField使用、300msデバウンス付きインクリメンタルサーチ）in webapp/src/app/products/page.tsx
- [x] T012 [US4] 検索ロジックを実装する（display_name, brand, categoryを対象に部分一致フィルタ）in webapp/src/app/products/page.tsx
- [x] T013 [US4] 検索変更時にページ1へリセットするロジックを追加する in webapp/src/app/products/page.tsx

**Checkpoint**: テキスト検索でリアルタイムに商品が絞り込まれ、検索変更でページ1にリセットされる。

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: 全ストーリーの統合と仕上げ

- [x] T014 全条件リセットボタンを実装する（検索・フィルター・ソートを一括クリア）in webapp/src/app/products/page.tsx
- [x] T015 0件時の「該当する商品がありません」メッセージを実装する in webapp/src/app/products/page.tsx
- [x] T016 レスポンシブ対応を調整する（モバイルでブランド・最終購入日カラムを非表示にする等）in webapp/src/app/products/page.tsx
- [x] T017 quickstart.md の全テスト確認ポイントを手動で検証する

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **User Story 1 (Phase 2)**: Depends on Setup completion
- **User Story 2 (Phase 3)**: Depends on User Story 1（テーブルが存在する前提）
- **User Story 3 (Phase 4)**: Depends on User Story 2（ページネーションとの統合）
- **User Story 4 (Phase 5)**: Depends on User Story 3（フィルターとの統合）
- **Polish (Phase 6)**: Depends on all user stories being complete

### Within Each User Story

- データ処理パイプライン: 検索 → フィルター → ソート → ページネーション の順で適用
- 各ストーリーは前のストーリーのステート管理を拡張する形で実装

---

## Implementation Strategy

### MVP First (User Story 1 + 2)

1. Complete Phase 1: Setup（ナビゲーション + ページ骨格）
2. Complete Phase 2: User Story 1（テーブル表示 + ソート）
3. Complete Phase 3: User Story 2（ページネーション）
4. **STOP and VALIDATE**: テーブル表示・ソート・ページネーションが動作するか確認
5. Deploy/demo if ready

### Incremental Delivery

1. Setup → テーブル + ソート → ページネーション → **MVP完成**
2. カテゴリフィルター追加 → テスト → Deploy
3. テキスト検索追加 → テスト → Deploy
4. Polish（リセット、0件表示、レスポンシブ）→ 完成

---

## Notes

- 全タスクは単一ファイル（webapp/src/app/products/page.tsx）への変更が中心
- 既存の `/api/products` エンドポイントを変更なしで利用
- MUI Table の既存パターン（他ページ参照）に準拠
- 価格は `toLocaleString()` でフォーマット、日付は YYYY-MM-DD 形式
