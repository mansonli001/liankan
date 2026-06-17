import { seededShuffle } from './rng'

/**
 * 会话级随机顺序池（方案A）纯逻辑。
 * 把全部关卡当内容池，按随机顺序闯关、不与最近玩过的重复。
 */

// 生成 1..total 的随机排列；尽量避免队首落在最近玩过的关卡
export function buildQueue(total: number, recent: number[], seed: number): number[] {
  const all = Array.from({ length: total }, (_, i) => i + 1)
  const q = seededShuffle(all, seed)
  if (recent.length && recent.includes(q[0])) {
    const idx = q.findIndex(l => !recent.includes(l))
    if (idx > 0) {
      ;[q[0], q[idx]] = [q[idx], q[0]]
    }
  }
  return q
}

// 从游标处取下一个不在 recent 的关卡；耗尽则返回兜底并标记队列结束
export function pickNext(
  queue: number[],
  cursor: number,
  recent: number[]
): { level: number; nextCursor: number } {
  let i = cursor
  while (i < queue.length && recent.includes(queue[i])) i++
  if (i >= queue.length) {
    const level = queue[cursor] ?? queue[0] ?? 1
    return { level, nextCursor: queue.length }
  }
  return { level: queue[i], nextCursor: i + 1 }
}

// 维护最近玩过列表（去重、限长、最新在前）
export function pushRecent(recent: number[], level: number, cap: number): number[] {
  const next = [level, ...recent.filter(l => l !== level)]
  return next.slice(0, cap)
}
