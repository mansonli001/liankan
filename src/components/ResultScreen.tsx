'use client'
import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Level } from '@/lib/types'
import { MISTAKE_RESULT_COPY } from '@/lib/copy'
import { saveScoreCard } from '@/lib/shareCard'
import Confetti from './Confetti'

interface ResultScreenProps {
  level: Level
  won: boolean
  mistakes: number
  timeSeconds?: number
  onContinue: () => void
}

export function ResultScreen({ level, won, mistakes, timeSeconds = 0, onContinue }: ResultScreenProps) {
  const router = useRouter()
  const [sharing, setSharing] = useState(false)
  const stars = won ? (mistakes === 0 ? 3 : mistakes === 1 ? 2 : 1) : 0
  const mins = Math.floor(timeSeconds / 60)
  const secs = timeSeconds % 60

  return (
    <>
      {won && <Confetti />}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50"
        onClick={onContinue}
      >
        <motion.div
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          transition={{ type: 'spring', damping: 25 }}
          className="bg-surface-container-lowest border-t-[3px] border-x-[3px] border-ink w-full max-w-[390px] p-8 pb-safe"
          onClick={e => e.stopPropagation()}
        >
          {/* 结果图标 */}
          <div className="text-center mb-5">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', delay: 0.2 }}
              className={`text-6xl ${won ? '' : 'opacity-60 grayscale'}`}
            >
              {won ? '🏆' : '💀'}
            </motion.div>
          </div>

          {/* 关卡信息 */}
          <div className="text-center mb-6">
            <div className="text-pixel-sm font-mono text-on-surface-variant mb-2 tracking-widest uppercase">
              CH.{level.chapter} · LV.{level.level}
            </div>
            <h2 className="text-pixel-lg font-pixel text-on-surface">{level.theme}</h2>
          </div>

          {/* 星星评分 */}
          <div className="flex justify-center gap-4 mb-7">
            {[1, 2, 3].map(i => (
              <motion.div
                key={i}
                initial={{ scale: 0, rotate: -45, opacity: 0 }}
                animate={{ scale: 1, rotate: 0, opacity: i <= stars ? 1 : 0.35 }}
                transition={{ delay: 0.3 + i * 0.15, type: 'spring', stiffness: 200 }}
                className={`w-14 h-14 border-[3px] border-ink flex items-center justify-center ${i <= stars ? 'bg-primary shadow-pixel' : 'bg-surface-container-high'}`}
              >
                <span className={`text-2xl ${i <= stars ? 'pixel-star' : 'grayscale opacity-40'}`}>★</span>
              </motion.div>
            ))}
          </div>

          {/* 结果文字 */}
          <div className="text-center mb-7">
            <p className="text-pixel-md font-pixel text-on-surface">
              {won ? MISTAKE_RESULT_COPY[mistakes] || '太棒了！' : '挑战失败'}
            </p>
            {won && (
              <p className="text-pixel-sm font-mono text-on-surface-variant mt-2">
                用时 {mins} 分 {secs} 秒
              </p>
            )}
          </div>

          {/* 分享按钮 */}
          {won && (
            <motion.button
              type="button"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
              disabled={sharing}
              onClick={async () => {
                setSharing(true)
                try {
                  await saveScoreCard({
                    chapter: level.chapter,
                    chapterName: level.chapterName,
                    level: level.level,
                    theme: level.theme,
                    stars,
                    timeSeconds,
                  })
                } catch {
                  // 兜底：文本复制
                  const text = `我在拾光连连看中通关了第${level.chapter}章第${level.level}关「${level.theme}」，获得了${stars}颗星！`
                  try {
                    await navigator.clipboard.writeText(text)
                    alert('成绩已复制到剪贴板')
                  } catch {
                    alert(text)
                  }
                } finally {
                  setSharing(false)
                }
              }}
              className="w-full py-3 bg-surface-container-lowest border-[3px] border-ink shadow-pixel pixel-shadow-active flex items-center justify-center gap-2 mb-4 font-mono text-pixel-sm text-on-surface disabled:opacity-50"
            >
              <span className="text-base">{sharing ? '⏳' : '📤'}</span>
              <span>{sharing ? '生成中...' : '保存成绩卡'}</span>
            </motion.button>
          )}

          {/* 按钮组 */}
          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => router.push('/')}
              className="flex-1 py-4 bg-surface-container-high border-[3px] border-ink shadow-pixel pixel-shadow-active font-pixel text-pixel-md text-on-surface"
            >
              返回
            </button>
            <button
              type="button"
              onClick={onContinue}
              className="flex-1 py-4 bg-primary text-on-primary border-[3px] border-ink shadow-pixel pixel-shadow-active font-pixel text-pixel-md"
            >
              {won ? '下一关' : '再试一次'}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </>
  )
}
