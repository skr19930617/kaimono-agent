# Research: ソート可能な商品一覧テーブル

## R1: テーブルソート・ページネーション・フィルターの実装方式

**Decision**: MUI標準のTable + クライアントサイドステート管理で実装

**Rationale**:
- 既存プロジェクトで MUI Table を多用しており、パターンが統一される
- 商品マスターは数百〜数千件程度で、クライアントサイド処理で十分なパフォーマンス
- MUI TableSortLabel でソートUI、TablePagination でページネーションを標準的に実装可能
- サーバーサイドページネーションは不要（データ量が小さい）

**Alternatives considered**:
- MUI DataGrid (X): 高機能だが追加依存が必要。現在のプロジェクトでは未使用で、シンプルなテーブルには過剰
- TanStack Table: 強力なヘッドレステーブルライブラリだが、MUI統一の方針に合わない
- サーバーサイドページネーション: データ量がJSONファイル規模なので不要

## R2: テキスト検索のデバウンス

**Decision**: 300msのデバウンスを適用したインクリメンタルサーチ

**Rationale**:
- キー入力ごとにフィルタリングすると不要な再レンダリングが発生する
- 300msはタイピング中の自然な入力間隔で、レスポンシブに感じられる
- React useStateと setTimeout/clearTimeout で簡単に実装可能（useCallback内）

**Alternatives considered**:
- デバウンスなし: 入力ごとの再レンダリングは問題ないデータ量だが、UXのベストプラクティスとしてデバウンスを採用
- lodash debounce: 追加依存不要な自前実装で十分

## R3: null値のソート処理

**Decision**: null/undefined値はソート時に常に末尾に配置

**Rationale**:
- ブランド(brand)と最終購入日(last_purchased)にnull値が存在しうる
- 末尾配置はユーザーにとって直感的（「データなし」は優先度が低い）
- comparator関数内でnullチェックを行い、昇順・降順いずれでも末尾に固定

**Alternatives considered**:
- null値を先頭に配置: 「未入力」を目立たせたい場合に有用だが、一般的な商品一覧では不要
- null値を文字列として扱う（"-"として扱う）: ソート結果が直感的でなくなる
