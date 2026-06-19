import { useEffect, useState } from 'react'
import { MODULES, getModule } from './content'
import { FLAT_STEPS } from './store'
import { RoadmapView } from './components/RoadmapView'
import { LessonPlayer } from './components/LessonPlayer'

type View = { kind: 'roadmap' } | { kind: 'lesson'; moduleId: string; stepId: string }

export function App() {
  const [view, setView] = useState<View>({ kind: 'roadmap' })

  // ビュー切り替え時に最上部へ
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [view])

  if (view.kind === 'lesson') {
    const module = getModule(view.moduleId)
    const step = module?.steps.find((s) => s.id === view.stepId)
    if (module && step) {
      const flatIdx = FLAT_STEPS.findIndex((f) => f.moduleId === view.moduleId && f.stepId === view.stepId)
      const nextFlat = FLAT_STEPS[flatIdx + 1]
      return (
        <LessonPlayer
          module={module}
          step={step}
          hasNext={!!nextFlat}
          onBack={() => setView({ kind: 'roadmap' })}
          onNext={() => nextFlat && setView({ kind: 'lesson', moduleId: nextFlat.moduleId, stepId: nextFlat.stepId })}
        />
      )
    }
  }

  // コンテンツ未ロード時のガード
  if (MODULES.length === 0) {
    return (
      <div className="grid min-h-screen place-items-center p-8 text-center text-slate-400">
        学習コンテンツを読み込めませんでした。
      </div>
    )
  }

  return <RoadmapView onOpenStep={(moduleId, stepId) => setView({ kind: 'lesson', moduleId, stepId })} />
}
