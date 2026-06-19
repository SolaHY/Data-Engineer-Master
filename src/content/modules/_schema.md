# コンテンツJSONスキーマ

各 `*.json` は 1 モジュール。`src/content/index.ts` が自動で読み込む。

```jsonc
{
  "id": "module-id",
  "title": "モジュール名",
  "icon": "🌱",           // ロードマップ段階の絵文字
  "tier": "Foundation Level",
  "description": "1〜2文の説明",
  "steps": [
    {
      "id": "step-id",
      "title": "ステップ名",
      "icon": "💻",
      "intro": "導入インプット (markdown)",
      "quizBasic": [
        { "q": "設問", "options": ["A", "B", "C", "D"], "answer": 0, "explain": "解説" }
      ],
      "deepDive": "深掘りインプット (markdown)",
      "quizAdvanced": [ /* 同形式 */ ],
      "test": [ /* 同形式 */ ]
    }
  ]
}
```

学習フロー: `intro → quizBasic → deepDive → quizAdvanced → test`（テスト合格で次ステップ解放）。
