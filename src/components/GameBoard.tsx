'use client'
import { AnimatePresence, motion } from 'framer-motion'
import WordTile from './WordTile'
import MistakeBar from './MistakeBar'
import { GameState, COLOR_BG_SOLVED, COLOR_TEXT_SOLVED } from '@/lib/types'
import { useState, useEffect, useCallback } from 'react'

interface Props {
  state: GameState
  onTileClick: (word: string) => void
  onSubmit: () => void
  onShuffle: () => void
}

export default function GameBoard({ state, onTileClick, onSubmit, onShuffle }: Props) {
  const { levelData, boardWords, selected, solvedLevels, mistakes, maxMistakes, nearMiss, status } = state
  const [shakeWords, setShakeWords] = useState<string[]>([])

  const handleErrorShake = useCallback(() => {
    const timer = setTimeout(() => {
      const prevSelected = state.guessHistory[state.guessHistory.length - 1]?.words || []
      if (prevSelected.length === 4) {
        setShakeWords([...prevSelected])
        setTimeout(() => setShakeWords([]), 400)
      }
    }, 0)
    return () => clearTimeout(timer)
  }, [state.guessHistory])

  useEffect(() => {
    if (selected.length === 0 && mistakes > 0 && !nearMiss && status === 'playing') {
      handleErrorShake()
    }
  }, [selected.length, mistakes, nearMiss, status, handleErrorShake])

  if (!levelData) return null

  const solvedGroups = levelData.groups
    .filter(g => solvedLevels.includes(g.level))
    .sort((a, b) => a.level - b.level)

  const difficultyLevels = [
    { color: 'bg-difficulty-easy', label: '简单', active: solvedLevels.includes(0) },
    { color: 'bg-difficulty-medium', label: '中等', active: solvedLevels.includes(1) },
    { color: 'bg-difficulty-hard', label: '较难', active: solvedLevels.includes(2) },
    { color: 'bg-difficulty-hell', label: '地狱', active: solvedLevels.includes(3) },
  ]

  const canSubmit = selected.length === 4 && status === 'playing'

  return (
    <div className="flex flex-col gap-unit w-full max-w-[390px] mx-auto px-container-padding">
      {/* 状态行 - 爱心和难度标签 */}
      <div className="flex justify-between items-start mb-4">
        {/* 爱心追踪器 */}
        <MistakeBar mistakes={mistakes} max={maxMistakes} />

        {/* 难度标签 */}
        <div className="flex flex-col items-end gap-1.5">
          <div className="flex gap-1.5">
            {difficultyLevels.map((level, index) => (
              <div
                key={index}
                className={`w-7 h-7 border-2 border-ink ${level.color} transition-all duration-200 ${level.active ? 'opacity-100' : 'opacity-30'}`}
              />
            ))}
          </div>
          <div className="flex gap-1">
            {difficultyLevels.map((level, index) => (
              <span key={index} className="text-[9px] font-mono w-7 text-center text-on-surface-variant">
                {level.label}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* 选中信息 */}
      <div className="flex justify-between items-center mb-2 px-1">
        <span className={`font-mono text-pixel-sm uppercase tracking-wider ${selected.length === 4 ? 'text-primary' : 'text-on-surface-variant'}`}>
          {selected.length === 4 ? '连接！' : `已选 ${selected.length}/4`}
        </span>
        <button
          type="button"
          onClick={onShuffle}
          className="flex items-center gap-1 text-on-surface font-mono text-pixel-sm bg-surface-container-lowest border-2 border-ink shadow-pixel-sm pixel-shadow-active px-2.5 py-1"
        >
          <span className="text-[14px]">🔀</span>
          <span>重排</span>
        </button>
      </div>

      {/* 已解出的组 */}
      {solvedGroups.map(group => (
        <motion.div
          key={group.level}
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className={`${COLOR_BG_SOLVED[group.color]} ${COLOR_TEXT_SOLVED[group.color]} border-[3px] border-ink shadow-pixel p-3 text-center mb-3`}
        >
          <div className="font-pixel text-pixel-md">{group.label}</div>
          <div className="opacity-90 text-pixel-sm font-mono mt-1">{group.words.join('  ')}</div>
          {group.revealText && (
            <div className="opacity-80 text-xs mt-1.5 leading-relaxed font-body">{group.revealText}</div>
          )}
        </motion.div>
      ))}

      {/* 差一个提示 */}
      <AnimatePresence>
        {nearMiss && (
          <motion.div
            initial={{ opacity: 0, y: 4, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4 }}
            className="text-center font-mono text-pixel-sm bg-difficulty-medium text-[#1a1a1a] border-2 border-ink shadow-pixel-sm px-4 py-2 mb-3"
          >
            差一个就对了！再想想～
          </motion.div>
        )}
      </AnimatePresence>

      {/* 棋盘格子 */}
      <div className="bg-surface-container border-[3px] border-ink shadow-pixel p-3 no-scanlines">
        <div className="grid grid-cols-4 gap-tile-gap">
          <AnimatePresence>
            {boardWords.map(word => {
              const isSelected = selected.includes(word)
              const isShaking = shakeWords.includes(word)
              const isNearMiss = nearMiss && isSelected

              let tileAnimate: Record<string, unknown> = {}

              if (isShaking) {
                tileAnimate = {
                  x: [0, -6, 6, -4, 4, 0],
                  transition: { duration: 0.4 }
                }
              }

              if (isNearMiss) {
                tileAnimate = {
                  scale: [1, 1.05, 1],
                  transition: { duration: 0.3, repeat: 1 }
                }
              }

              return (
                <WordTile
                  key={word}
                  word={word}
                  selected={isSelected}
                  solved={false}
                  onClick={() => onTileClick(word)}
                  animate={Object.keys(tileAnimate).length > 0 ? tileAnimate : undefined}
                />
              )
            })}
          </AnimatePresence>
        </div>
      </div>

      {/* 操作按钮 */}
      <div className="mt-section-margin flex flex-col items-center gap-5">
        <button
          type="button"
          onClick={onSubmit}
          disabled={!canSubmit}
          className={`
            w-full py-4 font-pixel text-pixel-lg border-[3px] border-ink
            transition-all duration-100
            ${canSubmit
              ? 'bg-primary text-on-primary shadow-pixel pixel-shadow-active'
              : 'bg-surface-container-high text-on-surface-variant/50 cursor-not-allowed shadow-pixel-sm'
            }
          `}
        >
          {canSubmit ? '连接！' : '请选4个词'}
        </button>
      </div>
    </div>
  )
}
