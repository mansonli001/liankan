/**
 * 种子化随机数工具。
 * 仅用于关卡内容轮换/呈现顺序打乱等娱乐用途，非安全场景。
 */

// mulberry32：快速、可复现的 32 位种子伪随机发生器
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return function () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// 基于种子的 Fisher-Yates 洗牌（不改原数组）
export function seededShuffle<T>(arr: T[], seed: number): T[] {
  const a = [...arr]
  const rand = mulberry32(seed)
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// 生成一个会话随机种子
export function makeSeed(): number {
  return (Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0
}
