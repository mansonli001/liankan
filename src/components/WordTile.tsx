'use client'
import { motion, type TargetAndTransition } from 'framer-motion'

interface Props {
  word: string
  selected: boolean
  solved: boolean
  solvedColor?: string
  onClick: () => void
  animate?: Record<string, unknown>
}

export default function WordTile({ word, selected, solved, solvedColor, onClick, animate }: Props) {
  return (
    <motion.button
      type="button"
      layout
      onClick={onClick}
      disabled={solved}
      whileTap={{ scale: 0.96 }}
      animate={animate as TargetAndTransition | undefined}
      transition={{ duration: 0.1 }}
      className={`
        relative aspect-square flex items-center justify-center
        font-tile text-tile-md text-center leading-tight px-1
        select-none cursor-pointer border-[3px] border-ink
        transition-all duration-100 pixel-shadow-active
        ${solved
          ? `${solvedColor} opacity-0 pointer-events-none`
          : selected
            ? 'bg-primary text-on-primary shadow-pixel-active translate-x-[2px] translate-y-[2px]'
            : 'bg-surface-container-lowest text-on-surface shadow-pixel hover:bg-surface-container'
        }
      `}
    >
      {word}
    </motion.button>
  )
}
