// 学習コンテンツのデータモデル
// 1モジュール（ロードマップの大セクション）= 複数ステップ
// 1ステップ = 導入 → 基礎クイズ → 深掘り → 応用クイズ → 確認テスト の5フェーズ

export interface QuizQuestion {
  /** 設問文 */
  q: string
  /** 選択肢（4つ推奨） */
  options: string[]
  /** 正解の選択肢インデックス（0始まり） */
  answer: number
  /** 解説（なぜ正解か） */
  explain: string
}

export interface Step {
  id: string
  title: string
  icon: string
  /** 導入インプット（markdown） */
  intro: string
  /** 基礎クイズ */
  quizBasic: QuizQuestion[]
  /** 深掘りインプット（markdown） */
  deepDive: string
  /** 応用クイズ */
  quizAdvanced: QuizQuestion[]
  /** 確認テスト（合格でステップ完了） */
  test: QuizQuestion[]
}

export interface Module {
  id: string
  title: string
  /** ロードマップ上の段階を表す絵文字（🌱🌿🌲🌳🎯💼 など） */
  icon: string
  /** 段階ラベル */
  tier: string
  description: string
  steps: Step[]
}

// ステップ内のフェーズ定義
export type PhaseKind = 'intro' | 'quizBasic' | 'deepDive' | 'quizAdvanced' | 'test'

export const PHASE_ORDER: PhaseKind[] = ['intro', 'quizBasic', 'deepDive', 'quizAdvanced', 'test']

export const PHASE_META: Record<PhaseKind, { label: string; icon: string; kind: 'read' | 'quiz' }> = {
  intro: { label: '導入インプット', icon: '📖', kind: 'read' },
  quizBasic: { label: '基礎クイズ', icon: '✏️', kind: 'quiz' },
  deepDive: { label: '深掘りインプット', icon: '📚', kind: 'read' },
  quizAdvanced: { label: '応用クイズ', icon: '🧩', kind: 'quiz' },
  test: { label: '確認テスト', icon: '🎯', kind: 'quiz' },
}

// 進捗データ（localStorage に保存）
export interface StepProgress {
  /** 完了したフェーズ */
  phasesDone: PhaseKind[]
  /** 各クイズフェーズの最高スコア（正答数 / 問題数） */
  scores: Partial<Record<PhaseKind, { correct: number; total: number }>>
  /** ステップ完了（確認テスト合格） */
  completed: boolean
}

export interface ProgressState {
  /** moduleId/stepId をキーにしたステップ進捗 */
  steps: Record<string, StepProgress>
  /** 連続学習日数の記録 */
  streak: { count: number; lastDay: string | null }
  /** 累計獲得XP */
  xp: number
}
