import { useMemo, useState } from 'react'
import type { Module, PhaseKind, Step } from '../types'
import { PHASE_META, PHASE_ORDER } from '../types'
import { useProgress } from '../store'
import { renderMarkdown } from '../lib/markdown'
import { Quiz } from './Quiz'

interface Props {
  module: Module
  step: Step
  /** ロードマップへ戻る */
  onBack: () => void
  /** 次のステップへ（あれば） */
  onNext: () => void
  hasNext: boolean
}

const PASS_RATIO: Partial<Record<PhaseKind, number>> = {
  quizBasic: 0.6,
  quizAdvanced: 0.6,
  test: 0.8,
}

export function LessonPlayer({ module, step, onBack, onNext, hasNext }: Props) {
  const { getStep, completePhase } = useProgress()
  const progress = getStep(module.id, step.id)

  // 最初の未完了フェーズから開始
  const initial = useMemo(() => {
    const i = PHASE_ORDER.findIndex((p) => !progress.phasesDone.includes(p))
    return i === -1 ? 0 : i
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step.id])

  const [phaseIdx, setPhaseIdx] = useState(initial)
  const [justCompletedStep, setJustCompletedStep] = useState(false)
  const phase = PHASE_ORDER[phaseIdx]
  const meta = PHASE_META[phase]

  function goPhase(i: number) {
    setPhaseIdx(i)
    setJustCompletedStep(false)
  }

  function finishReadPhase() {
    completePhase(module.id, step.id, phase)
    if (phaseIdx < PHASE_ORDER.length - 1) goPhase(phaseIdx + 1)
  }

  function finishQuizPhase(score: { correct: number; total: number }, passed: boolean) {
    if (!passed) return // Quiz 側で再挑戦
    completePhase(module.id, step.id, phase, score)
    if (phase === 'test') {
      setJustCompletedStep(true)
    } else if (phaseIdx < PHASE_ORDER.length - 1) {
      // 少し余韻を持たせて次フェーズへ
      setTimeout(() => goPhase(phaseIdx + 1), 600)
    }
  }

  const stepCompleted = progress.completed

  return (
    <div className="mx-auto max-w-3xl px-4 pb-24 pt-6">
      {/* ヘッダー */}
      <div className="mb-6 flex items-center gap-3">
        <button
          onClick={onBack}
          className="rounded-lg border border-ink-600 bg-ink-700/50 px-3 py-2 text-sm text-slate-300 transition hover:bg-ink-700"
        >
          ← ロードマップ
        </button>
        <div className="min-w-0">
          <div className="truncate text-xs text-slate-400">
            {module.icon} {module.title}
          </div>
          <div className="truncate text-lg font-bold text-white">
            {step.icon} {step.title}
          </div>
        </div>
      </div>

      {/* フェーズ・ステッパー */}
      <div className="mb-8 flex items-center justify-between gap-1">
        {PHASE_ORDER.map((p, i) => {
          const done = progress.phasesDone.includes(p)
          const active = i === phaseIdx
          const m = PHASE_META[p]
          return (
            <button
              key={p}
              onClick={() => goPhase(i)}
              className="group flex flex-1 flex-col items-center gap-1.5"
              title={m.label}
            >
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-full border-2 text-lg transition ${
                  active
                    ? 'border-brand-400 bg-brand-500/20 scale-110'
                    : done
                      ? 'border-emerald-500 bg-emerald-500/15'
                      : 'border-ink-600 bg-ink-700/40 opacity-70'
                }`}
              >
                {done && !active ? '✓' : m.icon}
              </div>
              <span className={`text-[10px] leading-tight ${active ? 'text-brand-400' : 'text-slate-500'}`}>
                {m.label}
              </span>
            </button>
          )
        })}
      </div>

      {/* ステップ完了画面 */}
      {justCompletedStep || (stepCompleted && phase === 'test') ? (
        <div className="card animate-pop-in p-8 text-center">
          <div className="mb-3 text-6xl">🏆</div>
          <h2 className="text-2xl font-bold text-white">ステップ完了！</h2>
          <p className="mt-2 text-slate-300">
            「{step.title}」をマスターしました。次のステップが解放されました。
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
            {hasNext && (
              <button
                onClick={onNext}
                className="rounded-xl bg-gradient-to-r from-brand-500 to-accent-500 px-7 py-3 font-bold text-ink-900 transition hover:opacity-90"
              >
                次のステップへ →
              </button>
            )}
            <button
              onClick={onBack}
              className="rounded-xl border border-ink-600 bg-ink-700/50 px-7 py-3 font-semibold text-slate-200 transition hover:bg-ink-700"
            >
              ロードマップへ戻る
            </button>
          </div>
        </div>
      ) : meta.kind === 'read' ? (
        <ReadPhase
          html={renderMarkdown(phase === 'intro' ? step.intro : step.deepDive)}
          label={meta.label}
          icon={meta.icon}
          onDone={finishReadPhase}
        />
      ) : (
        <div>
          <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-300">
            <span className="text-lg">{meta.icon}</span>
            {meta.label}
            <span className="text-slate-500">（合格ライン {Math.round((PASS_RATIO[phase] ?? 0.6) * 100)}%）</span>
          </div>
          <Quiz
            key={phase}
            questions={phase === 'quizBasic' ? step.quizBasic : phase === 'quizAdvanced' ? step.quizAdvanced : step.test}
            passRatio={PASS_RATIO[phase] ?? 0.6}
            onDone={finishQuizPhase}
            accent={phase === 'test' ? 'accent' : 'brand'}
          />
        </div>
      )}
    </div>
  )
}

function ReadPhase({ html, label, icon, onDone }: { html: string; label: string; icon: string; onDone: () => void }) {
  return (
    <div className="animate-slide-up">
      <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-300">
        <span className="text-lg">{icon}</span>
        {label}
      </div>
      <article className="card prose max-w-none p-6 sm:p-8" dangerouslySetInnerHTML={{ __html: html }} />
      <button
        onClick={onDone}
        className="mt-6 w-full rounded-xl bg-gradient-to-r from-brand-500 to-accent-500 px-6 py-3 font-bold text-ink-900 transition hover:opacity-90"
      >
        理解した！クイズへ進む →
      </button>
    </div>
  )
}
