import type { Module } from '../types'

// modules/*.json を全て読み込む。
// 表示順はロードマップの段階順（下記 ORDER）で固定する。
const files = import.meta.glob<{ default: Module }>('./modules/*.json', { eager: true })

const byId: Record<string, Module> = {}
for (const path in files) {
  const mod = files[path].default
  byId[mod.id] = mod
}

// ロードマップの並び順（メールのツリー構造に対応）
const ORDER = [
  'foundation',
  'programming',
  'sql-mastery',
  'data-storage',
  'data-warehousing',
  'etl',
  'big-data',
  'cloud',
  'orchestration',
  'modern-stack',
  'devops',
  'governance',
  'portfolio',
  'career',
]

export const MODULES: Module[] = ORDER.map((id) => byId[id]).filter(Boolean)

// 残り（ORDER に未登録のものがあれば末尾に追加）
for (const id in byId) {
  if (!ORDER.includes(id)) MODULES.push(byId[id])
}

export function getModule(id: string): Module | undefined {
  return MODULES.find((m) => m.id === id)
}

/** 全ステップ数 */
export const TOTAL_STEPS = MODULES.reduce((n, m) => n + m.steps.length, 0)
