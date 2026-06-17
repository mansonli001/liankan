'use client'
import { useState, useCallback } from 'react'
import { Level, GameState } from '@/lib/types'
import { shuffle, checkGuess } from '@/lib/gameLogic'

const MAX_MISTAKES = 4

export function useGameState() {
  const [state, setState] = useState<GameState>({
    levelData: null,
    boardWords: [],
    selected: [],
    solvedLevels: [],
    mistakes: 0,
    maxMistakes: MAX_MISTAKES,
    guessHistory: [],
    status: 'idle',
    nearMiss: false,
    lastSolvedGroup: null,
  })

  // 初始化新关卡
  const initLevel = useCallback((data: Level) => {
    setState({
      levelData: data,
      boardWords: shuffle(data.words),
      selected: [],
      solvedLevels: [],
      mistakes: 0,
      maxMistakes: MAX_MISTAKES,
      guessHistory: [],
      status: 'playing',
      nearMiss: false,
      lastSolvedGroup: null,
    })
  }, [])

  const toggleSelect = useCallback((word: string) => {
    setState(prev => {
      if (prev.status !== 'playing') return prev
      const isSelected = prev.selected.includes(word)
      if (isSelected) return { ...prev, selected: prev.selected.filter(w => w !== word), nearMiss: false }
      if (prev.selected.length >= 4) return prev
      return { ...prev, selected: [...prev.selected, word], nearMiss: false }
    })
  }, [])

  const submitGuess = useCallback(() => {
    setState(prev => {
      if (!prev.levelData || prev.selected.length !== 4 || prev.status !== 'playing') return prev

      const result = checkGuess(prev.selected, prev.levelData.groups)
      const record = { words: prev.selected, correct: result.correct, level: result.level }
      const newHistory = [...prev.guessHistory, record]

      if (result.correct && result.level !== undefined) {
        const group = prev.levelData.groups.find(g => g.level === result.level)!
        const newSolved = [...prev.solvedLevels, result.level]
        const solvedWords = new Set(
          prev.levelData.groups
            .filter(g => newSolved.includes(g.level))
            .flatMap(g => g.words)
        )
        const newBoard = prev.boardWords.filter(w => !solvedWords.has(w))
        const won = newSolved.length === 4

        return {
          ...prev,
          boardWords: newBoard,
          selected: [],
          solvedLevels: newSolved,
          guessHistory: newHistory,
          status: won ? 'won' : 'playing',
          nearMiss: false,
          lastSolvedGroup: group,
        }
      }

      if (result.nearMiss) {
        return { ...prev, guessHistory: newHistory, nearMiss: true }
      }

      const newMistakes = prev.mistakes + 1
      const lost = newMistakes >= MAX_MISTAKES
      return {
        ...prev,
        selected: [],
        mistakes: newMistakes,
        guessHistory: newHistory,
        status: lost ? 'lost' : 'playing',
        nearMiss: false,
        lastSolvedGroup: null,
      }
    })
  }, [])

  const shuffleBoard = useCallback(() => {
    setState(prev => ({ ...prev, boardWords: shuffle(prev.boardWords), selected: [] }))
  }, [])

  const clearNearMiss = useCallback(() => {
    setState(prev => ({ ...prev, nearMiss: false }))
  }, [])

  const clearLastSolved = useCallback(() => {
    setState(prev => ({ ...prev, lastSolvedGroup: null }))
  }, [])

  return { state, initLevel, toggleSelect, submitGuess, shuffleBoard, clearNearMiss, clearLastSolved }
}