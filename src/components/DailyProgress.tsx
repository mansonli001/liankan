'use client'
import { DAILY_MILESTONE_COPY } from '@/lib/copy'
import { motion } from 'framer-motion'

interface DailyProgressProps {
  count: number
  max: number
}

export function DailyProgress({ count, max }: DailyProgressProps) {
  const segments = Math.max(max, 1)
  const filled = Math.min(count, segments)
  const milestone = Object.keys(DAILY_MILESTONE_COPY)
    .map(k => parseInt(k))
    .filter(n => count >= n && count < n + 1)
    .pop()

  return (
    <div className="bg-surface-container-lowest border-[3px] border-ink shadow-pixel p-5">
      {/* 标题 */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-pixel-sm font-mono text-on-surface-variant tracking-widest uppercase">Daily</span>
        <span className="text-pixel-md font-mono text-primary">{count}/{max}</span>
      </div>

      {/* 阶梯方块进度条 */}
      <div className="flex gap-1">
        {Array.from({ length: segments }).map((_, i) => (
          <motion.div
            key={i}
            initial={{ scaleY: 0 }}
            animate={{ scaleY: 1 }}
            transition={{ delay: i * 0.04, type: 'spring', stiffness: 300, damping: 20 }}
            className={`flex-1 h-5 border-2 border-ink ${i < filled ? 'bg-difficulty-easy' : 'bg-surface-container-high'}`}
          />
        ))}
      </div>

      {/* 里程碑提示 */}
      {milestone && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mt-4"
        >
          <span className="inline-block bg-primary text-on-primary text-pixel-sm font-mono px-4 py-1.5 border-2 border-ink shadow-pixel-sm">
            {DAILY_MILESTONE_COPY[milestone]}
          </span>
        </motion.div>
      )}
    </div>
  )
}
