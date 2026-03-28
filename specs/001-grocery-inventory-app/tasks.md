# Tasks: 買い物履歴PDF解析による在庫管理・買い物リスト自動生成

**Input**: Design documents from `/specs/001-grocery-inventory-app/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: テスト未要求のため、テストタスクは含まない。

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: 既存プロジェクトの確認と基盤整備

- [x] T001 既存の scripts/parse_receipts.py が正常動作することを確認し、output/ の3ファイルが最新であることを検証する
- [x] T002 webapp/ の依存パッケージをインストールし、`npm run dev` で起動できることを確認する
- [x] T003 [P] webapp/src/lib/db.ts のデータ読み込みパスが正しく output/ と data/ を参照していることを確認する

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: 全画面で共通利用するレイアウト・ナビゲーション・データアクセス層

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T004 webapp/src/app/layout.tsx に全画面共通のナビゲーションバー（ダッシュボード・在庫管理・買い物リスト・注文履歴へのリンク）を実装し、スマホ対応のレスポンシブレイアウトにする
- [x] T005 [P] webapp/src/lib/db.ts の getProducts, getOrders, getItems, getInventory, saveInventory が正しい型で動作することを確認する
- [x] T006 [P] webapp/src/lib/calculator.ts の generateShoppingList が仕様通り（購入間隔ベース・在庫考慮・購入回数2回以上or在庫あり）動作することを確認する

**Checkpoint**: 共通レイアウト・データアクセス層が準備完了。ユーザーストーリー実装を開始可能。

---

## Phase 3: User Story 1 - 領収書PDFから購入履歴を取り込む (Priority: P1) 🎯 MVP

**Goal**: data/フォルダにPDFを配置しスクリプトで解析すると、商品マスタ・注文一覧・購入商品データが生成される

**Independent Test**: `python3 scripts/parse_receipts.py` を実行し、output/ の3ファイルが正しく生成され、名寄せ・カテゴリ分類・購入統計が正確であることを確認する

### Implementation for User Story 1

- [x] T007 [US1] scripts/parse_receipts.py の parse_pdf() がよりどり割引・バンドル商品を正しく処理していることを検証し、不具合があれば修正する
- [x] T008 [US1] scripts/parse_receipts.py の normalize_product_name() が産地・ブランド・重量/サイズ・税率を正しく分離していることを検証し、不具合があれば修正する
- [x] T009 [US1] scripts/parse_receipts.py の make_canonical_key() が産地違いの同一商品を正しく統合し、raw_names に全バリエーションを保持していることを検証する
- [x] T010 [US1] scripts/parse_receipts.py の categorize() が約15カテゴリへの分類を正しく行っていることを検証し、未分類（その他）が多い場合はキーワードを追加する
- [x] T011 [US1] scripts/parse_receipts.py の build_product_master() が購入回数・平均価格・価格範囲・平均購入間隔を正しく集計していることを検証する
- [x] T012 [US1] 重複PDFファイル（同一注文番号）が正しくスキップされることを検証する（data/ に同一注文番号の (1).pdf が存在）

**Checkpoint**: PDF解析パイプラインが正常動作。商品マスタ・注文データが正確に生成される。

---

## Phase 4: User Story 2 - 在庫を管理する (Priority: P1)

**Goal**: 商品マスタから商品を検索・フィルタし、在庫数を+/-で調整・永続化できる

**Independent Test**: 在庫管理画面で商品を検索し、在庫数を変更してブラウザリロード後も保持されることを確認する

### Implementation for User Story 2

- [x] T013 [US2] webapp/src/app/api/products/route.ts が product_master.json を正しく返すことを確認する
- [x] T014 [P] [US2] webapp/src/app/api/inventory/route.ts の GET が data/inventory.json を正しく返すことを確認する
- [x] T015 [P] [US2] webapp/src/app/api/inventory/route.ts の POST が在庫を更新し、quantity < 0 の場合は 0 に切り上げ、updated_at を記録して永続化することを確認する
- [x] T016 [US2] webapp/src/app/inventory/page.tsx のキーワード検索（display_name, raw_names, brand）が正しく動作することを確認する
- [x] T017 [US2] webapp/src/app/inventory/page.tsx のカテゴリフィルタ・「在庫ありのみ」フィルタが正しく動作することを確認する
- [x] T018 [US2] webapp/src/app/inventory/page.tsx の+/-ボタンによる在庫数変更が即座に保存されることを確認する
- [x] T019 [US2] webapp/src/app/inventory/page.tsx をスマホ画面幅（375px）でレスポンシブ表示されるよう調整する（テーブルのスクロールやカード表示切替など）

**Checkpoint**: 在庫管理が完全に動作。検索・フィルタ・在庫更新・永続化・スマホ対応が完了。

---

## Phase 5: User Story 3 - 買い物リストを自動生成する (Priority: P1)

**Goal**: 指定日数分の買い物リストを自動生成し、カテゴリ別に表示、チェック機能・推定金額表示を提供する

**Independent Test**: 在庫を入力した状態で7日分のリストを生成し、在庫変更後に再生成して結果が変わることを確認する

### Implementation for User Story 3

- [x] T020 [US3] webapp/src/app/api/shopping-list/route.ts が days パラメータを受け取り、calculator.ts の generateShoppingList を呼んで正しいレスポンス形式（items, total_items, total_estimated_price）を返すことを確認する
- [x] T021 [US3] webapp/src/app/shopping-list/page.tsx の期間選択（3, 5, 7, 10, 14日）とリスト生成ボタンが正しく動作することを確認する
- [x] T022 [US3] webapp/src/app/shopping-list/page.tsx のカテゴリ別グルーピング表示が正しく動作することを確認する
- [x] T023 [US3] webapp/src/app/shopping-list/page.tsx のチェックボックスが視覚マークのみ（在庫への自動反映なし）として正しく動作することを確認する
- [x] T024 [US3] webapp/src/app/shopping-list/page.tsx の各商品の推定価格・合計金額表示が正しく動作することを確認する
- [x] T025 [US3] webapp/src/app/shopping-list/page.tsx の raw_names[0] 表示（ライフネットスーパーでの再注文用）が正しく表示されることを確認する
- [x] T026 [US3] webapp/src/app/shopping-list/page.tsx をスマホ画面幅（375px）でレスポンシブ表示されるよう調整する

**Checkpoint**: 買い物リスト自動生成が完全に動作。在庫反映・期間選択・カテゴリ表示・金額表示・スマホ対応が完了。

---

## Phase 6: User Story 4 - ダッシュボードで全体を把握する (Priority: P2)

**Goal**: トップ画面で登録商品数・在庫登録数・カテゴリ数・カテゴリ別在庫状況・Top10を一覧表示する

**Independent Test**: ダッシュボード画面を開き、統計情報と各画面へのリンクが正しく表示されることを確認する

### Implementation for User Story 4

- [x] T027 [US4] webapp/src/app/page.tsx の統計カード（登録商品数・在庫登録数・カテゴリ数）が正しく表示されることを確認する
- [x] T028 [P] [US4] webapp/src/app/page.tsx のカテゴリ別在庫状況（在庫あり / 全商品数）が正しく表示されることを確認する
- [x] T029 [P] [US4] webapp/src/app/page.tsx のよく買う商品Top10（購入回数順）が正しく表示されることを確認する
- [x] T030 [US4] webapp/src/app/page.tsx をスマホ画面幅（375px）でレスポンシブ表示されるよう調整する

**Checkpoint**: ダッシュボードが完全に動作。統計情報・リンク・スマホ対応が完了。

---

## Phase 7: User Story 5 - 注文履歴を確認する (Priority: P3)

**Goal**: 過去の注文一覧（日付・店舗・金額・品目数）を確認できる

**Independent Test**: 注文履歴画面を開き、全注文が正しく表示されることを確認する

### Implementation for User Story 5

- [x] T031 [US5] webapp/src/app/api/orders/route.ts が orders.json を正しく返すことを確認する
- [x] T032 [US5] webapp/src/app/history/page.tsx に注文一覧（注文日・店舗名・合計金額・品目数）を表示する実装を行う
- [x] T033 [US5] webapp/src/app/history/page.tsx をスマホ画面幅（375px）でレスポンシブ表示されるよう調整する

**Checkpoint**: 注文履歴が完全に動作。全注文の一覧表示・スマホ対応が完了。

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: 全画面横断の品質向上

- [x] T034 [P] 全画面のナビゲーションでアクティブページのハイライト表示を実装する（webapp/src/app/layout.tsx）
- [x] T035 [P] 全API routeのエラーハンドリングを確認し、JSONファイル読み込み失敗時に適切なエラーレスポンスを返すようにする
- [x] T036 全画面をスマホ実機またはブラウザDevToolsのモバイルビューで最終確認し、操作しづらい箇所を修正する
- [x] T037 quickstart.md の手順に沿って、クリーンな状態からセットアップ→全機能動作確認を実施する

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **US1 (Phase 3)**: Depends on Foundational. スクリプトの検証のみ（Webapp不要）
- **US2 (Phase 4)**: Depends on Foundational + US1 output（product_master.json が必要）
- **US3 (Phase 5)**: Depends on Foundational + US1 output + US2（在庫データが必要）
- **US4 (Phase 6)**: Depends on Foundational + US1 output（統計表示のみ）
- **US5 (Phase 7)**: Depends on Foundational + US1 output（注文データのみ）
- **Polish (Phase 8)**: Depends on all user stories being complete

### User Story Dependencies

- **US1 (P1)**: 独立。他ストーリーの前提となるデータを生成。
- **US2 (P1)**: US1のoutput（product_master.json）が必要。
- **US3 (P1)**: US1のoutput + US2の在庫機能が前提。
- **US4 (P2)**: US1のoutput が必要。US2, US3と並行可能。
- **US5 (P3)**: US1のoutput が必要。全ストーリーと並行可能。

### Within Each User Story

- Models/data layer before service logic
- Service logic before UI/endpoint
- Core implementation before responsive adjustments
- Commit after each task or logical group

### Parallel Opportunities

- T005, T006 は並行実行可能（Phase 2内）
- T014, T015 は並行実行可能（Phase 4内）
- T028, T029 は並行実行可能（Phase 6内）
- US4 と US5 は US1 完了後に並行実行可能
- T034, T035 は並行実行可能（Phase 8内）

---

## Implementation Strategy

### MVP First (User Story 1 → 2 → 3)

1. Complete Phase 1: Setup（既存プロジェクト確認）
2. Complete Phase 2: Foundational（共通レイアウト・データ層）
3. Complete Phase 3: US1 - PDF解析検証
4. Complete Phase 4: US2 - 在庫管理
5. Complete Phase 5: US3 - 買い物リスト生成
6. **STOP and VALIDATE**: 3つのP1ストーリーが完全に動作することを確認
7. Deploy/demo if ready

### Incremental Delivery

1. Setup + Foundational → 基盤完成
2. US1（PDF解析検証）→ データの正確性が保証される
3. US2（在庫管理）→ 在庫の入力・管理が可能に
4. US3（買い物リスト）→ **コア価値が完成**（MVP!）
5. US4（ダッシュボード）→ 全体把握が可能に
6. US5（注文履歴）→ 参照機能追加
7. Polish → 品質向上

---

## Notes

- このプロジェクトは既存実装が大部分完成しており、タスクの多くは「検証・確認・調整」が中心
- 新規実装が必要なのは主にレスポンシブ対応（FR-011）と共通ナビゲーション
- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Commit after each task or logical group
