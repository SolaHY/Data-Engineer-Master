# 🌳 Data Engineer Master — 学習プラットフォーム

データエンジニアを目指すための、アプリ風インタラクティブ学習プラットフォームです。
基礎からクラウド・ビッグデータまでのロードマップを、段階的な学習フローで攻略できます。

> 学習フロー：**📖 導入インプット → ✏️ 基礎クイズ → 📚 深掘りインプット → 🧩 応用クイズ → 🎯 確認テスト → 次のステップ解放**

## ✨ 特徴

- **段階学習フロー** — 各ステップが「知識インプット → 簡単なクイズ → より深いインプット → 難しいクイズ → テスト」で構成。テストに合格すると次のステップが解放されます。
- **進捗の視覚化** — 全体達成率リング、モジュール別プログレスバー、完了ステップ数、獲得XP、連続学習日数（ストリーク）をダッシュボードで表示。
- **ロードマップ・スキルツリー** — メールのツリー構造をそのまま、🌱 Foundation 〜 💼 Career までの14モジュールに整理。
- **自動保存** — 学習進捗はブラウザ（localStorage）に自動保存。サーバー不要。
- **豊富な教材** — 全14モジュール / 68ステップ / 748問のクイズ（すべて日本語、コード例つき）。

## 🗺️ カリキュラム（14モジュール）

| # | モジュール | 段階 |
|---|-----------|------|
| 01 | Foundation（基礎） | 🌱 Foundation |
| 02 | プログラミングスキル | 🌿 Programming |
| 03 | SQL マスタリー | 🌿 SQL |
| 04 | データストレージ | 🌲 Storage |
| 05 | データウェアハウジング | 🌲 Warehousing |
| 06 | ETL / ELT エンジニアリング | 🌲 ETL |
| 07 | ビッグデータ・エコシステム | 🌳 Big Data |
| 08 | クラウド・データエンジニアリング | 🌳 Cloud |
| 09 | データオーケストレーション | 🌳 Orchestration |
| 10 | モダンデータスタック | 🌳 Modern Stack |
| 11 | DevOps for Data Engineers | 🌳 DevOps |
| 12 | 監視とガバナンス | 🌳 Governance |
| 13 | ポートフォリオ・プロジェクト | 🎯 Portfolio |
| 14 | キャリアパス | 💼 Career |

## 🚀 ローカルで動かす

```bash
npm install
npm run dev      # http://localhost:5173
```

ビルド：

```bash
npm run build    # dist/ に出力
npm run preview  # ビルド結果をプレビュー
```

## 🛠️ 技術スタック

- **Vite + React 18 + TypeScript** — モダンなSPA
- **Tailwind CSS** — アプリ風のUI/アニメーション
- **marked** — markdown教材のレンダリング
- 進捗管理：React Context + localStorage（依存ライブラリなし）

## 🌐 デプロイ

`main` ブランチへの push で GitHub Actions が自動ビルドし、GitHub Pages へ公開します
（`.github/workflows/deploy.yml`）。リポジトリの **Settings → Pages → Source** を
**GitHub Actions** に設定してください。

公開URL（Pages有効化後）：`https://solahy.github.io/Data-Engineer-Master/`

## 📁 コンテンツの追加・編集

教材は `src/content/modules/*.json` に格納されています。スキーマは
[`src/content/modules/_schema.md`](src/content/modules/_schema.md) を参照。
JSONを追加・編集するだけでカリキュラムを拡張できます（表示順は `src/content/index.ts` の `ORDER`）。

---

💡 **Key Insight:** SQL + Python + Cloud + Spark + ETL をマスターして、市場価値の高いデータエンジニアへ。
