export const GROUP_SOLVE_COPY: Record<string, string[]> = {
  green:  ['热身完成 ✓', '开门红！', '小菜一碟～', '绿色拿下！'],
  yellow: ['状态不错 ✓', '越来越顺了', '黄色攻克！', '思路清晰！'],
  orange: ['眼力过人 ✓', '这组有陷阱，你看穿了', '橙色到手！', '厉害了！'],
  red:    ['完美！全部猜对！', '你是真的懂！', '隐藏关联被你发现了！', '今天开了眼界！'],
}

export const MISTAKE_RESULT_COPY: Record<number, string> = {
  0: '零失误通关！⭐⭐⭐',
  1: '一次失误，几乎完美 ⭐⭐',
  2: '有惊无险 ⭐',
  3: '最后一次机会险过！⭐',
}

export const NEAR_MISS_COPY = [
  '差一个就对了！再想想～',
  '非常接近了！',
  '就差一步！',
  '再仔细看看～',
]

export const DAILY_MILESTONE_COPY: Record<number, string> = {
  5:  '🔥 手感来了！',
  10: '💪 今日过半，继续冲！',
  20: '🧠 20关达成！专注力满级',
  30: '🏆 今日30关全通！今天封神了',
}

export const CHAPTER_UNLOCK_COPY: Record<number, string> = {
  2: '🎬 新章节解锁：影视音乐！准备好了吗？',
  3: '📱 新章节解锁：网络文化！这届有点难',
  4: '🏛️ 新章节解锁：文化考古！地狱难度预警',
}

export function getRandomCopy(arr: string[]): string {
  return arr[Math.floor(Math.random() * arr.length)]
}