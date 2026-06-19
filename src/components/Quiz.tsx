import { useState } from 'react'
import type { QuizQuestion } from '../types'

interface Props {
  questions: QuizQuestion[]
  passRatio: number
  /** クイズ完了時（スコアと合否を通知） */
  onDone: (score: { correct: number; total: number }, passed: boolean) => void
  accent?: 'brand' | 'accent'
}

export function Quiz({ questions, passRatio, onDone, accent = 'brand' }: Props) {
  const [idx, setIdx] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [revealed, setRevealed] = useState(false)
  const [correct, setCorrect] = useState(0)
  const [finished, setFinished] = useState(false)

  const q = questions[idx]
  const isLast = idx === questions.length - 1
  const ratio = correct / questions.length
  const passed = ratio >= passRatio

  function choose(i: number) {
    if (revealed) return
    setSelected(i)
    setRevealed(true)
    if (i === q.answer) setCorrect((c) => c + 1)
  }

  function next() {
    if (isLast) {
      setFinished(true)
      onDone({ correct, total: questions.length }, passed)
    } else {
      setIdx((n) => n + 1)
      setSelected(null)
      setRevealed(false)
    }
  }

  function retry() {
    setIdx(0)
    setSelected(null)
    setRevealed(false)
    setCorrect(0)
    setFinished(false)
  }

  if (finished) {
    return (
      <div className="card p-8 text-center animate-pop-in">
        <div className="text-6xl mb-3">{passed ? '🎉' : '💪'}</div>
        <h3 className="text-2xl font-bold text-white">
          {correct} / {questions.length} 正解
        </h3>
        <p className={`mt-2 text-lg font-semibold ${passed ? 'text-brand-400' : 'text-amber-400'}`}>
          {passed ? '合格！次に進めます' : `あと少し（合格ライン ${Math.round(passRatio * 100)}%）`}
        </p>
        {!passed && (
          <button
            onClick={retry}
            className="mt-6 rounded-xl bg-amber-500/90 px-6 py-3 font-semibold text-ink-900 transition hover:bg-amber-400"
          >
            もう一度挑戦する 🔁
          </button>
        )}
      </div>
    )
  }

  const accentBg = accent === 'brand' ? 'bg-brand-500' : 'bg-accent-500'

  return (
    <div className="card p-6 sm:p-8 animate-slide-up">
      <div className="mb-4 flex items-center justify-between text-sm text-slate-400">
        <span>
          第 {idx + 1} 問 / {questions.length} 問
        </span>
        <span>正解 {correct}</span>
      </div>
      <div className="mb-5 h-1.5 w-full overflow-hidden rounded-full bg-ink-600">
        <div className={`h-full ${accentBg} transition-all`} style={{ width: `${(idx / questions.length) * 100}%` }} />
      </div>

      <h3 className="mb-5 text-lg font-semibold leading-relaxed text-white">{q.q}</h3>

      <div className="space-y-3">
        {q.options.map((opt, i) => {
          const isCorrect = i === q.answer
          const isChosen = i === selected
          let cls = 'border-ink-600 bg-ink-700/40 hover:border-brand-500/60 hover:bg-ink-700'
          if (revealed) {
            if (isCorrect) cls = 'border-emerald-500 bg-emerald-500/15'
            else if (isChosen) cls = 'border-rose-500 bg-rose-500/15'
            else cls = 'border-ink-600 bg-ink-700/30 opacity-60'
          }
          return (
            <button
              key={i}
              onClick={() => choose(i)}
              disabled={revealed}
              className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition ${cls}`}
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-ink-900/60 text-sm font-bold text-slate-300">
                {String.fromCharCode(65 + i)}
              </span>
              <span className="text-slate-100">{opt}</span>
              {revealed && isCorrect && <span className="ml-auto text-emerald-400">✓</span>}
              {revealed && isChosen && !isCorrect && <span className="ml-auto text-rose-400">✗</span>}
            </button>
          )
        })}
      </div>

      {revealed && (
        <div className="mt-5 animate-pop-in rounded-xl border border-brand-500/30 bg-brand-500/10 p-4">
          <p className="text-sm leading-relaxed text-slate-200">
            <span className="font-bold text-brand-400">解説：</span>
            {q.explain}
          </p>
        </div>
      )}

      {revealed && (
        <button
          onClick={next}
          className="mt-6 w-full rounded-xl bg-gradient-to-r from-brand-500 to-accent-500 px-6 py-3 font-bold text-ink-900 transition hover:opacity-90"
        >
          {isLast ? '結果を見る' : '次の問題へ →'}
        </button>
      )}
    </div>
  )
}
