'use client'
import { useState, useEffect, useCallback, useRef } from 'react'
import { GlobalProgress, STARS_FOR_MISTAKES } from '@/lib/types'
import { pushRecent } from '@/lib/rotation'
import { makeSeed, seededShuffle } from '@/lib/rng'

const STORAGE_KEY = 'liankan_progress'
const DAILY_MAX = 30
const RECENT_CAP = 5
const DEFAULT_TOTAL = 80

function getTodayStr(): string {
  const now = new Date()
  const bj = new Date(now.getTime() + 8 * 60 * 60 * 1000)
  return bj.toISOString().slice(0, 10).replace(/-/g, '')
}

function initProgress(): GlobalProgress {
  return {
    currentLevel: 1,
    levelResults: {},
    totalStars: 0,
    daily: { date: getTodayStr(), count: 0, maxDaily: DAILY_MAX },
    playOrder: [],
    orderCursor: 0,
    recentLevels: [],
  }
}

function loadProgress(): GlobalProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return initProgress()
    const p: GlobalProgress = JSON.parse(raw)
    // 每日重置
    const today = getTodayStr()
    if (!p.daily || p.daily.date !== today) {
      p.daily = { date: today, count: 0, maxDaily: DAILY_MAX }
    }
    // 旧存档惰性补全轮换字段
    if (!Array.isArray(p.playOrder)) p.playOrder = []
    if (typeof p.orderCursor !== 'number') p.orderCursor = 0
    if (!Array.isArray(p.recentLevels)) p.recentLevels = []
    return p
  } catch {
    return initProgress()
  }
}

function saveProgress(p: GlobalProgress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p))
  } catch {}
}

export function useProgress() {
  const [progress, setProgress] = useState<GlobalProgress>(initProgress)
  // 是否已从 localStorage 读出真实存档。
  // 关键：挂载首帧 progress 仍是 initProgress（currentLevel=1），
  // 任何「解锁判定/取下一关」必须等 hydrated 为 true 后再做，
  // 否则会用过期的 currentLevel=1 误判，把已解锁关卡当成锁定 → 弹回首页。
  const [hydrated, setHydrated] = useState(false)
  const progressRef = useRef(progress)

  useEffect(() => {
    const loaded = loadProgress()
    progressRef.current = loaded
    setProgress(loaded)
    setHydrated(true)
  }, [])

  useEffect(() => {
    progressRef.current = progress
  }, [progress])

  const completeLevel = useCallback((level: number, mistakes: number, won: boolean) => {
    setProgress(prev => {
      const stars = won ? STARS_FOR_MISTAKES[mistakes] ?? 0 : 0
      const existing = prev.levelResults[level]
      // 只在首次通关或提升星级时更新
      const shouldUpdate = !existing || (won && stars > existing.stars)

      const newResults = shouldUpdate ? {
        ...prev.levelResults,
        [level]: {
          status: won ? 'won' : 'lost' as 'won' | 'lost',
          mistakes,
          stars,
          completedAt: new Date().toISOString(),
        }
      } : prev.levelResults

      const totalStars = Object.values(newResults).reduce((s, r) => s + r.stars, 0)
      const newCurrentLevel = won ? Math.max(prev.currentLevel, level + 1) : prev.currentLevel

      // 每日计数
      const today = getTodayStr()
      const daily = prev.daily.date === today
        ? { ...prev.daily, count: Math.min(prev.daily.count + 1, DAILY_MAX) }
        : { date: today, count: 1, maxDaily: DAILY_MAX }

      const next: GlobalProgress = {
        ...prev,
        currentLevel: newCurrentLevel,
        levelResults: newResults,
        totalStars,
        daily,
      }
      progressRef.current = next
      saveProgress(next)
      return next
    })
  }, [])

  // 取随机的下一关：仅在「已解锁」池内随机，优先未通关、再优先非最近玩过。
  // 这样「继续挑战」永远不会落到锁定关卡（避免被踢回首页），
  // 同时实现会话级随机轮换与不重复（recentLevels 去重）。
  // exclude：强制排除某关（通常是当前关），避免 router.push 到相同 URL
  //          导致页面 key 不变、组件不重挂载而「点击无变化」。
  const getNextLevel = useCallback((total: number = DEFAULT_TOTAL, exclude?: number): number => {
    const prev = progressRef.current
    const recent = prev.recentLevels ?? []

    // 1) 已解锁池（level <= currentLevel），并裁剪到 total 上限
    const unlocked = Array.from({ length: total }, (_, i) => i + 1)
      .filter(l => l <= prev.currentLevel)
    if (unlocked.length === 0) return 1

    // 2) 优先未通关；若全部通关则允许重玩
    const cleared = (l: number) => (prev.levelResults[l]?.stars ?? 0) > 0
    const uncleared = unlocked.filter(l => !cleared(l))
    let candidates = uncleared.length > 0 ? uncleared : unlocked

    // 3) 强制排除当前关（仅当排除后仍有候选），确保「下一关」一定切到不同关
    if (exclude != null) {
      const withoutCurrent = candidates.filter(l => l !== exclude)
      if (withoutCurrent.length > 0) candidates = withoutCurrent
    }

    // 4) 优先排除最近玩过；若排除后为空则回退到全部候选
    const fresh = candidates.filter(l => !recent.includes(l))
    if (fresh.length > 0) candidates = fresh

    // 5) 种子随机取一关，并记录顺序快照（仅用于观感/调试）
    const shuffled = seededShuffle(candidates, makeSeed())
    const picked = shuffled[0]

    const next: GlobalProgress = {
      ...prev,
      playOrder: shuffled,
      orderCursor: 1,
    }
    progressRef.current = next
    setProgress(next)
    saveProgress(next)
    return picked
  }, [])

  // 记录"刚进入/玩过"某关，用于不重复
  const markVisited = useCallback((level: number) => {
    setProgress(prev => {
      const next: GlobalProgress = {
        ...prev,
        recentLevels: pushRecent(prev.recentLevels ?? [], level, RECENT_CAP),
      }
      progressRef.current = next
      saveProgress(next)
      return next
    })
  }, [])

  const getTodayCount = () => {
    const today = getTodayStr()
    return progress.daily.date === today ? progress.daily.count : 0
  }

  const getLevelStars = (level: number) => progress.levelResults[level]?.stars ?? 0
  const isLevelUnlocked = (level: number) => level <= progress.currentLevel
  const clearedCount = Object.values(progress.levelResults).filter(r => r.stars > 0).length

  return {
    progress,
    hydrated,
    completeLevel,
    getNextLevel,
    markVisited,
    getTodayCount,
    getLevelStars,
    isLevelUnlocked,
    clearedCount,
    totalStars: progress.totalStars,
    currentLevel: progress.currentLevel,
    dailyCount: getTodayCount(),
    dailyMax: DAILY_MAX,
  }
}
