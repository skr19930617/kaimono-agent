# Project Guidelines

## specflow Integration

This project uses [specflow](https://github.com/skr19930617/specflow) for issue-driven development.

### Prerequisites

- **speckit** (`.specify/`) — `/specflow` は speckit のコマンド群 (specify, clarify, plan, tasks, implement) を前提とする
- **Codex CLI** — `codex` コマンドがインストール済みであること（`npm install -g @openai/codex`）

### specflow Slash Command

- `/specflow <issue-url>` — GitHub issue からの全ワークフロー
- `/specflow` — issue URL をインタラクティブに入力
- `/specflow.setup` — CLAUDE.md をインタラクティブに設定

フロー: issue 取得 → speckit.specify → speckit.clarify (人間) → Codex review → speckit.clarify (人間) → speckit.plan → speckit.tasks → speckit.implement → Codex review

### Spec Kit Slash Commands (standalone)

speckit コマンドは `/specflow` の中で自動的に呼ばれるが、個別に使うことも可能:

- `/speckit.specify` — feature description から spec を作成
- `/speckit.clarify` — spec の曖昧さを検出し clarification
- `/speckit.plan` — spec から実装計画を生成
- `/speckit.tasks` — 計画からタスクリストを生成
- `/speckit.implement` — タスクに沿って実装

### Workflow Rules

- spec は speckit のディレクトリ構造 (`specs/<number>-<name>/spec.md`) で管理される
- レビューは Codex MCP サーバー経由で実行される（プロジェクトルートの `.mcp.json` で設定）
- 実装時は spec の acceptance criteria をすべて満たすこと
- `.specflow/` 配下のファイルは実装 diff に含めないこと
- レビュー指摘への対応時、spec の意図を変えないこと
- clarify と review 後の選択はユーザーがインタラクティブに決定する

## Tech Stack

<!-- /specflow.setup で自動設定、または手動で記載 -->

## Commands

<!-- /specflow.setup で自動設定、または手動で記載 -->

## Code Style

<!-- /specflow.setup で自動設定、または手動で記載 -->

## MANUAL ADDITIONS

<!-- プロジェクト固有のルールをここに追記 -->

## Active Technologies
- Python 3.x (PDF解析スクリプト), TypeScript 5.x (Webアプリ) + pdfplumber (PDF解析), Next.js 16.2 (App Router), React 19, Tailwind CSS 4 (001-grocery-inventory-app)
- JSONファイル (output/orders.json, output/items.json, output/product_master.json, data/inventory.json) (001-grocery-inventory-app)
- TypeScript 5.x（Next.js 16.2.1, React 19） + MUI 7.3.9（Material UI）, MUI Icons 7.3.9, Emotion 11.x (003-sortable-item-table)
- JSONファイル（output/product_master.json）— 既存のファイルベースストレージ (003-sortable-item-table)

## Recent Changes
- 001-grocery-inventory-app: Added Python 3.x (PDF解析スクリプト), TypeScript 5.x (Webアプリ) + pdfplumber (PDF解析), Next.js 16.2 (App Router), React 19, Tailwind CSS 4
