export type DifficultyLevel = 0 | 1 | 2 | 3
export type GroupColor = 'green' | 'yellow' | 'orange' | 'red'
export type LevelStatus = 'locked' | 'unlocked' | 'won' | 'perfect' // perfect = 零失误

export interface PuzzleGroup {
  level: DifficultyLevel
  color: GroupColor
  label: string
  words: string[]
  revealText?: string
}

export interface Level {
  level: number
  chapter: number
  chapterName: string
  theme: string
  words: string[]
  groups: PuzzleGroup[]
}

export interface Chapter {
  id: number
  name: string
  emoji: string
  levels: [number, number]  // [start, end]
  unlockStars: number
}

export interface LevelsIndex {
  totalLevels: number
  chapters: Chapter[]
  milestones: { at: number; text: string }[]
}

export interface GuessRecord {
  words: string[]
  correct: boolean
  level?: DifficultyLevel
}

// 单关游戏状态
export interface GameState {
  levelData: Level | null
  boardWords: string[]
  selected: string[]
  solvedLevels: DifficultyLevel[]
  mistakes: number
  maxMistakes: number
  guessHistory: GuessRecord[]
  status: 'idle' | 'playing' | 'won' | 'lost'
  nearMiss: boolean
  lastSolvedGroup: PuzzleGroup | null  // 刚解开的组，用于触发庆祝动画
}

// 全局进度（存 localStorage）
export interface GlobalProgress {
  currentLevel: number          // 当前进度关卡（最高解锁的下一关）
  levelResults: {               // key = level number
    [level: number]: {
      status: 'won' | 'lost'
      mistakes: number
      stars: number             // 0/1/2/3
      completedAt: string       // ISO日期
    }
  }
  totalStars: number
  // 每日进度
  daily: {
    date: string                // 'YYYYMMDD'
    count: number               // 今日已玩关数
    maxDaily: number            // 30
  }
  // 会话级随机顺序池（方案A）
  playOrder: number[]           // 当前随机排列的关卡队列
  orderCursor: number           // 队列游标
  recentLevels: number[]        // 最近玩过的关卡（限长、去重，避免连续重复）
}

// 颜色系统
// 四档颜色对应难度（green=简单 / yellow=中等 / orange=较难 / red=地狱）。
// 明度刻意交替（深绿-亮金-亮橙-深红），色相分明，保证四组一眼可辨。
export const COLOR_HEX = {
  green:  '#15803d', // 深绿
  yellow: '#eab308', // 金黄
  orange: '#ea580c', // 橙
  red:    '#b91c1c', // 红
} as const

export const COLOR_BG = {
  green:  'bg-[#15803d]',
  yellow: 'bg-[#eab308]',
  orange: 'bg-[#ea580c]',
  red:    'bg-[#b91c1c]',
} as const

// 各档对应的可读前景色：亮金色用深字，其余用白字，确保文字与背景对比充足。
export const COLOR_TEXT = {
  green:  'text-white',
  yellow: 'text-[#1a1a1a]',
  orange: 'text-white',
  red:    'text-white',
} as const

// 已解开组的卡片背景色（明显的实色）
export const COLOR_BG_SOLVED = {
  green:  'bg-[#16a34a]',   // 中绿
  yellow: 'bg-[#eab308]',   // 中黄
  orange: 'bg-[#f97316]',   // 中橙
  red:    'bg-[#dc2626]',   // 中红
} as const

// 已解开组的文字颜色（高对比度）
export const COLOR_TEXT_SOLVED = {
  green:  'text-white',
  yellow: 'text-[#1a1a1a]',
  orange: 'text-white',
  red:    'text-white',
} as const

export const STARS_FOR_MISTAKES: Record<number, number> = {
  0: 3,  // 零失误 → 3星
  1: 2,  // 1次失误 → 2星
  2: 1,  // 2次失误 → 1星
  3: 1,
  4: 0,  // 未通关
}