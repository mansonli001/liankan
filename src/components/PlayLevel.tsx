'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useLevel } from '@/hooks/useLevel'
import { useGameState } from '@/hooks/useGameState'
import { useProgress } from '@/hooks/useProgress'
import GameBoard from '@/components/GameBoard'
import { ResultScreen } from '@/components/ResultScreen'
import { GroupReveal } from '@/components/GroupReveal'
import { motion } from 'framer-motion'

interface Props {
  levelNum: number
}

/**
 * 单关游戏容器。
 * 由 /play/[level]/page.tsx 以 key={levelNum} 渲染，
 * 保证切关时整个组件全新挂载——status 从 idle 干净初始化，
 * 彻底消除「继续挑战」同段路由下的状态串台 bug。
 */
export default function PlayLevel({ levelNum }: Props) {
  const router = useRouter()
  const { level, loading, error } = useLevel(levelNum)
  const { state, initLevel, toggleSelect, submitGuess, shuffleBoard, clearLastSolved } = useGameState()
  const { completeLevel, isLevelUnlocked, getNextLevel, markVisited, hydrated } = useProgress()

  const startTimeRef = useRef<number>(Date.now())
  const [elapsed, setElapsed] = useState(0)
  // 切关过渡：点击「下一关」后先卸载结算页/Confetti（释放 WebGL），再跳路由，
  // 避免 WebGL 销毁与新页面挂载挤在同一帧导致点击卡顿/无响应
  const [leaving, setLeaving] = useState(false)

  // 关卡未解锁则回首页。
  // 必须等 hydrated（存档已从 localStorage 读出）后再判定：
  // 否则切关重挂载时 currentLevel 仍是初始值 1，会把已解锁关卡误判为锁定，
  // 在「下一关 / 继续挑战」点击后瞬间把人弹回首页（看起来就是「点了没反应」）。
  useEffect(() => {
    if (hydrated && !isLevelUnlocked(levelNum)) {
      router.push('/')
    }
  }, [levelNum, isLevelUnlocked, router, hydrated])

  // 进入即记录为"最近玩过"，供随机池不重复
  useEffect(() => {
    markVisited(levelNum)
  }, [levelNum, markVisited])

  // 初始化关卡：仅在空闲态首次注入数据
  useEffect(() => {
    if (level && state.status === 'idle') {
      initLevel(level)
      startTimeRef.current = Date.now()
    }
  }, [level, state.status, initLevel])

  // 游戏结束：记录真实用时 + 写入进度
  useEffect(() => {
    if (state.status === 'won' || state.status === 'lost') {
      setElapsed(Math.max(0, Math.floor((Date.now() - startTimeRef.current) / 1000)))
      completeLevel(levelNum, state.mistakes, state.status === 'won')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.status])

  // 通关 → 下一关；失败 → 原地重置当前关
  const handleContinue = useCallback(() => {
    if (state.status === 'won') {
      // 强制排除当前关，避免 push 到相同 URL 而页面无变化
      const next = getNextLevel(undefined, levelNum)
      if (next === levelNum) {
        // 极端情况（已无其它可玩关卡）：原地重置当前关，至少保证状态被重置
        if (level) {
          initLevel(level)
          startTimeRef.current = Date.now()
        }
      } else {
        // 先卸载结算页 + Confetti（同步释放 WebGL context），
        // 下一帧再 push 路由，把重活分散到两帧，消除点击瞬卡
        setLeaving(true)
        requestAnimationFrame(() => {
          router.push(`/play/${next}`)
        })
      }
    } else if (level) {
      initLevel(level)
      startTimeRef.current = Date.now()
    }
  }, [state.status, getNextLevel, levelNum, level, initLevel, router])

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-6">
        <div className="text-center bg-surface-container-lowest border-[3px] border-ink shadow-pixel p-8">
          <p className="font-pixel text-pixel-md text-on-surface">关卡不存在</p>
          <button
            type="button"
            onClick={() => router.push('/')}
            className="mt-5 px-6 py-3 bg-primary text-on-primary border-[3px] border-ink shadow-pixel pixel-shadow-active font-pixel text-pixel-md"
          >
            返回首页
          </button>
        </div>
      </div>
    )
  }

  if (loading || !level) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="w-10 h-10 border-[4px] border-ink border-t-primary"
        />
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-background pb-10">
      {/* 顶部导航 */}
      <div className="bg-primary border-b-[3px] border-ink px-container-padding pt-safe pt-4 pb-4">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => router.push('/')}
            className="w-10 h-10 bg-surface-container-lowest border-[3px] border-ink shadow-pixel-sm pixel-shadow-active flex items-center justify-center text-on-surface font-pixel"
          >
            <span className="text-lg">←</span>
          </button>
          <div className="text-center">
            <div className="text-pixel-sm font-mono text-on-primary/80 tracking-widest uppercase">
              CH.{level.chapter} · LV.{levelNum}
            </div>
            <div className="font-pixel text-pixel-md text-on-primary">{level.chapterName}</div>
          </div>
          <div className="w-10" />
        </div>
      </div>

      {/* 关卡主题 */}
      <div className="px-container-padding py-4">
        <div className="text-center">
          <h1 className="text-pixel-lg font-pixel text-primary tracking-wide">{level.theme}</h1>
          <p className="text-pixel-sm font-mono text-on-surface-variant mt-2 uppercase tracking-wider">Find 4 hidden links</p>
        </div>
      </div>

      {/* 游戏棋盘 */}
      <GameBoard
        state={state}
        onTileClick={toggleSelect}
        onSubmit={submitGuess}
        onShuffle={shuffleBoard}
      />

      {/* 组解开庆祝（终局时不再渲染，避免与结算页同为全屏 z-50 抢占点击） */}
      <GroupReveal
        group={state.status === 'playing' ? state.lastSolvedGroup : null}
        onComplete={clearLastSolved}
      />

      {/* 结果屏（leaving 时先卸载，释放 Confetti 的 WebGL context 再跳关） */}
      {!leaving && (state.status === 'won' || state.status === 'lost') && (
        <ResultScreen
          level={level}
          won={state.status === 'won'}
          mistakes={state.mistakes}
          timeSeconds={elapsed}
          onContinue={handleContinue}
        />
      )}
    </main>
  )
}
