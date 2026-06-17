'use client'
import { useState, useEffect } from 'react'
import { Level, LevelsIndex } from '@/lib/types'

export function useLevel(levelNum: number) {
  const [level, setLevel] = useState<Level | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!levelNum) return
    const controller = new AbortController()
    setLoading(true)
    setError(null)
    const pad = String(levelNum).padStart(3, '0')
    fetch(`/levels/level-${pad}.json`, { signal: controller.signal })
      .then(r => { if (!r.ok) throw new Error('关卡不存在'); return r.json() })
      .then(data => { setLevel(data); setLoading(false) })
      .catch(e => {
        if (e.name === 'AbortError') return // 过期请求被取消，忽略
        console.error('加载关卡失败:', e)
        setError(e.message)
        setLoading(false)
      })
    return () => controller.abort()
  }, [levelNum])

  return { level, loading, error }
}

export function useLevelsIndex() {
  const [index, setIndex] = useState<LevelsIndex | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    fetch('/levels/levels-index.json', { signal: controller.signal })
      .then(r => r.json())
      .then(setIndex)
      .catch(e => { if (e.name !== 'AbortError') console.error('加载关卡索引失败:', e) })
    return () => controller.abort()
  }, [])

  return index
}
