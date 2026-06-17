'use client'
import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { PuzzleGroup, COLOR_BG_SOLVED, COLOR_TEXT_SOLVED } from '@/lib/types'
import { GROUP_SOLVE_COPY, getRandomCopy } from '@/lib/copy'

interface GroupRevealProps {
  group: PuzzleGroup | null
  onComplete: () => void
}

export function GroupReveal({ group, onComplete }: GroupRevealProps) {
  const [show, setShow] = useState(false)

  useEffect(() => {
    if (group) {
      setShow(true)
      const timer = setTimeout(() => {
        setShow(false)
        onComplete()
      }, 2500)
      return () => clearTimeout(timer)
    }
  }, [group, onComplete])

  if (!group) return null

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4"
        >
          <motion.div
            initial={{ scale: 0.9, y: 16 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 16 }}
            transition={{ type: 'spring', damping: 18 }}
            className="bg-surface-container-lowest border-[3px] border-ink shadow-pixel-lg p-6 max-w-sm w-full"
          >
            {/* 顶部装饰 */}
            <div className="flex items-center justify-center mb-3">
              <motion.div
                animate={{ rotate: [0, -10, 10, -10, 10, 0] }}
                transition={{ duration: 0.5 }}
                className="text-4xl"
              >
                🎉
              </motion.div>
            </div>

            {/* 标题 */}
            <div className="text-center mb-4">
              <div className="text-pixel-sm font-mono text-on-surface-variant tracking-widest uppercase mb-1">
                Group {group.level + 1} Cleared
              </div>
              <div className="font-pixel text-pixel-lg text-on-surface">
                {getRandomCopy(GROUP_SOLVE_COPY[group.color])}
              </div>
            </div>

            {/* 组标签 */}
            <div className={`${COLOR_BG_SOLVED[group.color]} ${COLOR_TEXT_SOLVED[group.color]} border-[3px] border-ink shadow-pixel p-4 mb-4 text-center`}>
              <div className="font-pixel text-pixel-md">{group.label}</div>
              <div className="flex flex-wrap gap-2 justify-center mt-3">
                {group.words.map(word => (
                  <motion.span
                    key={word}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.1 * group.words.indexOf(word) }}
                    className="px-2.5 py-1 text-pixel-sm font-mono bg-surface-container-lowest text-on-surface border-2 border-ink"
                  >
                    {word}
                  </motion.span>
                ))}
              </div>
            </div>

            {/* 揭示文字 */}
            {group.revealText && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="text-sm text-on-surface-variant font-body bg-surface-container-high border-2 border-ink p-4 leading-relaxed"
              >
                💡 {group.revealText}
              </motion.p>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
