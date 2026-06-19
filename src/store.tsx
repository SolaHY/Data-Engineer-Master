import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { PhaseKind, ProgressState, StepProgress } from './types'
import { MODULES } from './content'

const STORAGE_KEY = 'dem-progress-v1'

const EMPTY: ProgressState = {
  steps: {},
  streak: { count: 0, lastDay: null },
  xp: 0,
}

export const XP_BY_PHASE: Record<PhaseKind, number> = {
  intro: 10,
  quizBasic: 20,
  deepDive: 10,
  quizAdvanced: 25,
  test: 50,
}

function load(): ProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return EMPTY
    return { ...EMPTY, ...JSON.parse(raw) }
  } catch {
    return EMPTY
  }
}

function todayStr(): string {
  const d = new Date()
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`
}

export function stepKey(moduleId: string, stepId: string): string {
  return `${moduleId}/${stepId}`
}

// 全ステップを (moduleId, stepId) のフラット順で取得
export const FLAT_STEPS = MODULES.flatMap((m) => m.steps.map((s) => ({ moduleId: m.id, stepId: s.id })))

interface ProgressContextValue {
  state: ProgressState
  getStep: (moduleId: string, stepId: string) => StepProgress
  isStepUnlocked: (moduleId: string, stepId: string) => boolean
  isModuleUnlocked: (moduleId: string) => boolean
  completePhase: (moduleId: string, stepId: string, phase: PhaseKind, score?: { correct: number; total: number }) => void
  resetAll: () => void
}

const ProgressContext = createContext<ProgressContextValue | null>(null)

const emptyStep: StepProgress = { phasesDone: [], scores: {}, completed: false }

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<ProgressState>(load)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state])

  const getStep = useCallback(
    (moduleId: string, stepId: string): StepProgress => state.steps[stepKey(moduleId, stepId)] ?? emptyStep,
    [state.steps],
  )

  const isStepUnlocked = useCallback(
    (moduleId: string, stepId: string): boolean => {
      const idx = FLAT_STEPS.findIndex((s) => s.moduleId === moduleId && s.stepId === stepId)
      if (idx <= 0) return true // 最初のステップは常に解放
      const prev = FLAT_STEPS[idx - 1]
      return state.steps[stepKey(prev.moduleId, prev.stepId)]?.completed ?? false
    },
    [state.steps],
  )

  const isModuleUnlocked = useCallback(
    (moduleId: string): boolean => {
      const mod = MODULES.find((m) => m.id === moduleId)
      if (!mod || mod.steps.length === 0) return true
      return isStepUnlocked(moduleId, mod.steps[0].id)
    },
    [isStepUnlocked],
  )

  const completePhase = useCallback(
    (moduleId: string, stepId: string, phase: PhaseKind, score?: { correct: number; total: number }) => {
      setState((prev) => {
        const key = stepKey(moduleId, stepId)
        const cur = prev.steps[key] ?? { phasesDone: [], scores: {}, completed: false }
        const firstTime = !cur.phasesDone.includes(phase)
        const phasesDone = firstTime ? [...cur.phasesDone, phase] : cur.phasesDone

        // スコアは最高記録を保持
        const scores = { ...cur.scores }
        if (score) {
          const old = scores[phase]
          if (!old || score.correct / score.total > old.correct / old.total) scores[phase] = score
        }

        const completed = cur.completed || phase === 'test'
        const newStep: StepProgress = { phasesDone, scores, completed }

        // XP（初回のみ付与）
        let xp = prev.xp
        if (firstTime) xp += XP_BY_PHASE[phase]

        // 連続学習日数の更新
        const today = todayStr()
        let streak = prev.streak
        if (streak.lastDay !== today) {
          const yd = new Date()
          yd.setDate(yd.getDate() - 1)
          const yStr = `${yd.getFullYear()}-${yd.getMonth() + 1}-${yd.getDate()}`
          streak = { count: streak.lastDay === yStr ? streak.count + 1 : 1, lastDay: today }
        }

        return { ...prev, steps: { ...prev.steps, [key]: newStep }, xp, streak }
      })
    },
    [],
  )

  const resetAll = useCallback(() => setState(EMPTY), [])

  const value = useMemo(
    () => ({ state, getStep, isStepUnlocked, isModuleUnlocked, completePhase, resetAll }),
    [state, getStep, isStepUnlocked, isModuleUnlocked, completePhase, resetAll],
  )

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>
}

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext)
  if (!ctx) throw new Error('useProgress must be used within ProgressProvider')
  return ctx
}
