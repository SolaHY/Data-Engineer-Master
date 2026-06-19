import { useMemo, useState } from 'react'
import { MODULES, TOTAL_STEPS } from '../content'
import { useProgress } from '../store'
import { PHASE_ORDER } from '../types'
import { ProgressRing } from './ProgressRing'

interface Props {
  onOpenStep: (moduleId: string, stepId: string) => void
}

export function RoadmapView({ onOpenStep }: Props) {
  const { state, getStep, isStepUnlocked, isModuleUnlocked, resetAll } = useProgress()
  const [open, setOpen] = useState<Record<string, boolean>>({})

  const completedCount = useMemo(
    () => Object.values(state.steps).filter((s) => s.completed).length,
    [state.steps],
  )
  const overall = TOTAL_STEPS ? completedCount / TOTAL_STEPS : 0

  // 現在地（最初の未完了かつ解放済みステップ）
  const current = useMemo(() => {
    for (const m of MODULES) {
      for (const s of m.steps) {
        const p = state.steps[`${m.id}/${s.id}`]
        if (!p?.completed && isStepUnlocked(m.id, s.id)) return { m, s }
      }
    }
    return null
  }, [state.steps, isStepUnlocked])

  return (
    <div className="mx-auto max-w-4xl px-4 pb-24 pt-8">
      {/* ヒーロー */}
      <header className="mb-8">
        <div className="flex items-center gap-2 text-sm font-medium text-brand-400">🌳 Data Engineer Master Tree</div>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          データエンジニア
          <span className="bg-gradient-to-r from-brand-400 to-accent-400 bg-clip-text text-transparent">
            {' '}
            学習プラットフォーム
          </span>
        </h1>
        <p className="mt-2 max-w-2xl text-slate-400">
          基礎からクラウド・ビッグデータまで。各ステップを
          <span className="text-brand-400">「インプット → 基礎クイズ → 深掘り → 応用クイズ → テスト」</span>
          の順に攻略して、着実にスキルツリーを育てよう。
        </p>
      </header>

      {/* ダッシュボード */}
      <section className="card mb-8 grid grid-cols-2 items-center gap-4 p-5 sm:grid-cols-4 sm:gap-2 sm:p-6">
        <div className="col-span-2 flex items-center gap-5 sm:col-span-1 sm:flex-col sm:items-start sm:gap-2">
          <ProgressRing value={overall} sublabel="全体達成率" size={104} />
        </div>
        <Stat icon="✅" value={`${completedCount} / ${TOTAL_STEPS}`} label="完了ステップ" />
        <Stat icon="⚡" value={`${state.xp}`} label="獲得 XP" />
        <Stat icon="🔥" value={`${state.streak.count}日`} label="連続学習" />
      </section>

      {/* 続きから */}
      {current && (
        <button
          onClick={() => onOpenStep(current.m.id, current.s.id)}
          className="group mb-8 flex w-full items-center gap-4 rounded-2xl bg-gradient-to-r from-brand-500/20 to-accent-500/20 p-5 text-left ring-1 ring-brand-500/30 transition hover:from-brand-500/30 hover:to-accent-500/30"
        >
          <div className="text-4xl">{current.s.icon}</div>
          <div className="min-w-0">
            <div className="text-xs font-semibold uppercase tracking-wide text-brand-400">続きから学習</div>
            <div className="truncate text-lg font-bold text-white">{current.s.title}</div>
            <div className="truncate text-sm text-slate-400">
              {current.m.icon} {current.m.title}
            </div>
          </div>
          <div className="ml-auto shrink-0 rounded-xl bg-white/10 px-4 py-2 font-semibold text-white transition group-hover:bg-white/20">
            再開 →
          </div>
        </button>
      )}

      {/* モジュールツリー */}
      <div className="space-y-4">
        {MODULES.map((m, mi) => {
          const moduleSteps = m.steps
          const done = moduleSteps.filter((s) => state.steps[`${m.id}/${s.id}`]?.completed).length
          const ratio = moduleSteps.length ? done / moduleSteps.length : 0
          const unlocked = isModuleUnlocked(m.id)
          const isOpen = open[m.id] ?? false

          return (
            <div key={m.id} className={`card overflow-hidden ${!unlocked ? 'opacity-70' : ''}`}>
              <button
                onClick={() => setOpen((o) => ({ ...o, [m.id]: !isOpen }))}
                className="flex w-full items-center gap-4 p-5 text-left transition hover:bg-white/[0.03]"
              >
                <div className="relative">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-ink-700 text-2xl">
                    {unlocked ? m.icon : '🔒'}
                  </div>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-ink-600/70 px-1.5 py-0.5 text-[10px] font-semibold text-slate-300">
                      {String(mi + 1).padStart(2, '0')}
                    </span>
                    <span className="text-[11px] font-medium text-accent-400">{m.tier}</span>
                  </div>
                  <h3 className="truncate text-lg font-bold text-white">{m.title}</h3>
                  <div className="mt-2 flex items-center gap-3">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink-600">
                      <div
                        className="h-full bg-gradient-to-r from-brand-500 to-accent-500 transition-all"
                        style={{ width: `${ratio * 100}%` }}
                      />
                    </div>
                    <span className="shrink-0 text-xs font-medium text-slate-400">
                      {done}/{moduleSteps.length}
                    </span>
                  </div>
                </div>
                <span className={`shrink-0 text-slate-500 transition ${isOpen ? 'rotate-180' : ''}`}>▾</span>
              </button>

              {isOpen && (
                <div className="border-t border-ink-600/60 px-5 pb-4 pt-1">
                  <p className="py-3 text-sm text-slate-400">{m.description}</p>
                  <ul className="space-y-1.5">
                    {moduleSteps.map((s) => {
                      const sp = getStep(m.id, s.id)
                      const sUnlocked = isStepUnlocked(m.id, s.id)
                      const phaseDone = sp.phasesDone.length
                      return (
                        <li key={s.id}>
                          <button
                            disabled={!sUnlocked}
                            onClick={() => onOpenStep(m.id, s.id)}
                            className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition ${
                              sUnlocked ? 'hover:bg-white/[0.04]' : 'cursor-not-allowed opacity-50'
                            }`}
                          >
                            <span className="text-xl">
                              {sp.completed ? '✅' : sUnlocked ? s.icon : '🔒'}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate font-medium text-slate-100">{s.title}</span>
                              {sUnlocked && !sp.completed && phaseDone > 0 && (
                                <span className="block text-xs text-brand-400">
                                  {phaseDone}/{PHASE_ORDER.length} フェーズ進行中
                                </span>
                              )}
                            </span>
                            {sUnlocked && (
                              <span className="shrink-0 text-xs font-semibold text-slate-400">
                                {sp.completed ? '復習' : phaseDone > 0 ? '再開' : '開始'} →
                              </span>
                            )}
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* フッター */}
      <footer className="mt-12 flex flex-col items-center gap-3 text-center text-xs text-slate-500">
        <p>進捗はこの端末（ブラウザ）に自動保存されます。</p>
        <button
          onClick={() => {
            if (confirm('すべての学習進捗をリセットします。よろしいですか？')) resetAll()
          }}
          className="rounded-lg border border-ink-600 px-3 py-1.5 text-slate-400 transition hover:bg-ink-700"
        >
          進捗をリセット
        </button>
      </footer>
    </div>
  )
}

function Stat({ icon, value, label }: { icon: string; value: string; label: string }) {
  return (
    <div className="flex flex-col items-center gap-0.5 rounded-xl bg-ink-700/40 px-3 py-3 text-center">
      <span className="text-xl">{icon}</span>
      <span className="text-lg font-bold text-white">{value}</span>
      <span className="text-[11px] text-slate-400">{label}</span>
    </div>
  )
}
