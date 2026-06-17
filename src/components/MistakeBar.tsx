'use client'
import { motion } from 'framer-motion'

interface Props {
  mistakes: number
  max: number
}

export default function MistakeBar({ mistakes, max }: Props) {
  const remaining = max - mistakes

  return (
    <div className="flex gap-1.5 bg-surface-container-lowest border-[3px] border-ink shadow-pixel-sm px-2.5 py-1.5">
      {Array.from({ length: max }).map((_, i) => {
        const alive = i < remaining
        return (
          <motion.span
            key={i}
            initial={false}
            animate={{ scale: alive ? 1 : 0.85 }}
            transition={{ type: 'spring', stiffness: 300, damping: 18 }}
            className="text-[20px] leading-none"
            style={{ filter: alive ? 'none' : 'grayscale(1)', opacity: alive ? 1 : 0.4 }}
            aria-hidden="true"
          >
            {alive ? '❤️' : '🤍'}
          </motion.span>
        )
      })}
    </div>
  )
}
