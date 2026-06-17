import { PuzzleGroup, DifficultyLevel } from './types'

// Fisher-Yates 洗牌
export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// 判断当前选中4词属于哪个组
export function checkGuess(
  selected: string[],
  groups: PuzzleGroup[]
): {
  correct: boolean
  level?: DifficultyLevel
  nearMiss: boolean
  revealText?: string
} {
  if (selected.length !== 4) return { correct: false, nearMiss: false }
  
  for (const group of groups) {
    const groupSet = new Set(group.words)
    const intersection = selected.filter(w => groupSet.has(w))
    
    if (intersection.length === 4) {
      return {
        correct: true,
        level: group.level,
        nearMiss: false,
        revealText: group.revealText
      }
    }
    
    if (intersection.length === 3) {
      return { correct: false, nearMiss: true }
    }
  }
  
  return { correct: false, nearMiss: false }
}

// 生成结果卡emoji序列
export function buildResultEmoji(
  guessHistory: { correct: boolean; level?: DifficultyLevel }[]
): string {
  const colorMap: Record<DifficultyLevel, string> = {
    0: '🟩', 1: '🟨', 2: '🟧', 3: '🟥'
  }
  
  return guessHistory
    .map(g => g.correct && g.level !== undefined ? colorMap[g.level] : '⬜')
    .join('')
}