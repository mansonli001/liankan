'use client'
import { useRouter } from 'next/navigation'
import { useProgress } from '@/hooks/useProgress'
import { useLevelsIndex } from '@/hooks/useLevel'
import { DailyProgress } from '@/components/DailyProgress'
import { motion } from 'framer-motion'

export default function Home() {
  const router = useRouter()
  const { currentLevel, totalStars, dailyCount, dailyMax, isLevelUnlocked, getLevelStars, getNextLevel, markVisited, clearedCount } = useProgress()
  const index = useLevelsIndex()
  const totalLevels = index?.totalLevels ?? 40

  const handleContinue = () => {
    const next = getNextLevel(totalLevels)
    router.push(`/play/${next}`)
  }

  const handleSelectLevel = (level: number) => {
    markVisited(level)
    router.push(`/play/${level}`)
  }

  return (
    <main className="min-h-screen bg-background pb-12">
      {/* 暗红顶栏 */}
      <div className="bg-primary border-b-[3px] border-ink px-container-padding pt-safe pt-8 pb-7">
        <div className="text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200 }}
            className="w-16 h-16 mx-auto mb-3 bg-surface-container-lowest border-[3px] border-ink shadow-pixel flex items-center justify-center"
          >
            <span className="text-3xl">🔗</span>
          </motion.div>
          <h1 className="text-pixel-xl font-pixel text-on-primary pixel-text-stroke tracking-wider">拾光连连看</h1>
          <p className="text-pixel-sm font-mono text-on-primary/80 mt-2 tracking-widest uppercase">集齐年代词条，打捞岁月星光</p>
        </div>
      </div>

      {/* 数据卡片 */}
      <div className="px-container-padding -mt-5">
        <div className="bg-surface-container-lowest border-[3px] border-ink shadow-pixel p-5">
          <div className="flex justify-around items-center">
            {[
              { val: totalStars, label: '星星' },
              { val: clearedCount, label: '已通关' },
              { val: totalLevels, label: '关卡' },
            ].map((s, i) => (
              <div key={s.label} className="flex items-center">
                {i > 0 && <div className="w-[3px] h-12 bg-ink mr-4" />}
                <div className="text-center">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.1 * (i + 1) }}
                    className="text-pixel-xl font-pixel text-primary"
                  >
                    {s.val}
                  </motion.div>
                  <div className="text-[10px] font-mono text-on-surface-variant tracking-widest uppercase mt-1">{s.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 每日进度 */}
      <div className="px-container-padding mt-5">
        <motion.div
          initial={{ y: 16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <DailyProgress count={dailyCount} max={dailyMax} />
        </motion.div>
      </div>

      {/* 继续按钮 */}
      <div className="px-container-padding mt-5">
        <motion.button
          type="button"
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.5 }}
          onClick={handleContinue}
          className="w-full py-5 bg-primary text-on-primary font-pixel text-pixel-lg border-[3px] border-ink shadow-pixel-lg pixel-shadow-active"
        >
          继续挑战 ▶
        </motion.button>
      </div>

      {/* 章节地图 */}
      <div className="px-container-padding mt-8">
        <h2 className="text-pixel-md font-pixel text-on-surface mb-4 flex items-center gap-2">
          <span className="text-lg">📚</span>
          <span>章节</span>
        </h2>
        {index?.chapters.map((chapter, chapterIndex) => {
          const isUnlocked = totalStars >= chapter.unlockStars
          const [start, end] = chapter.levels
          const totalChapterLevels = end - start + 1
          const completedLevels = Array.from({ length: totalChapterLevels }, (_, i) => start + i)
            .filter(l => getLevelStars(l) > 0).length
          const allCleared = completedLevels === totalChapterLevels

          return (
            <motion.div
              key={chapter.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 + chapterIndex * 0.1 }}
              className={`border-[3px] border-ink p-5 mb-4 ${isUnlocked ? 'bg-surface-container-lowest shadow-pixel' : 'bg-surface-container-high opacity-70'}`}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 border-2 border-ink flex items-center justify-center text-2xl ${isUnlocked ? 'bg-primary-fixed' : 'bg-surface-variant'}`}>
                    {chapter.emoji}
                  </div>
                  <div>
                    <div className={`font-pixel text-pixel-md ${isUnlocked ? 'text-on-surface' : 'text-on-surface-variant'}`}>
                      {chapter.name}
                    </div>
                    <div className="text-pixel-sm font-mono text-on-surface-variant tracking-wider">
                      {isUnlocked ? `LV ${start}-${end}` : `需要 ${chapter.unlockStars} ★ 解锁`}
                    </div>
                  </div>
                </div>
                {!isUnlocked && <span className="text-2xl">🔒</span>}
              </div>

              {isUnlocked && (
                <>
                  {/* 阶梯方块进度 */}
                  <div className="flex gap-1 mb-3">
                    {Array.from({ length: totalChapterLevels }).map((_, i) => (
                      <div
                        key={i}
                        className={`flex-1 h-3 border border-ink ${i < completedLevels ? 'bg-difficulty-easy' : 'bg-surface-container-high'}`}
                      />
                    ))}
                  </div>
                  <span className={`inline-block text-pixel-sm font-mono px-3 py-1 border-2 border-ink ${allCleared ? 'bg-difficulty-easy text-white' : 'bg-surface-container-high text-on-surface-variant'}`}>
                    {allCleared ? '✅ 全部通关' : `${completedLevels}/${totalChapterLevels} 通关`}
                  </span>
                </>
              )}
            </motion.div>
          )
        })}
      </div>

      {/* 关卡网格 */}
      <div className="px-container-padding mt-8">
        <h2 className="text-pixel-md font-pixel text-on-surface mb-4 flex items-center gap-2">
          <span className="text-lg">🎯</span>
          <span>关卡列表</span>
        </h2>
        <div className="grid grid-cols-5 gap-2.5">
          {Array.from({ length: totalLevels }, (_, i) => i + 1).map((level) => {
            const unlocked = isLevelUnlocked(level)
            const stars = getLevelStars(level)
            const isCurrent = level === currentLevel

            return (
              <motion.button
                key={level}
                type="button"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.02 * level }}
                onClick={() => unlocked && handleSelectLevel(level)}
                disabled={!unlocked}
                className={`
                  aspect-square flex flex-col items-center justify-center
                  font-pixel border-[3px] border-ink transition-all
                  ${unlocked
                    ? isCurrent
                      ? 'bg-primary text-on-primary shadow-pixel pixel-shadow-active'
                      : stars > 0
                        ? 'bg-difficulty-easy text-white shadow-pixel-sm pixel-shadow-active'
                        : 'bg-surface-container-lowest text-on-surface shadow-pixel-sm pixel-shadow-active'
                    : 'bg-surface-container-high text-on-surface-variant/40 cursor-not-allowed'
                  }
                `}
              >
                <span className="text-pixel-md">{unlocked ? level : '🔒'}</span>
                {stars > 0 && (
                  <span className="text-[8px] flex gap-px mt-0.5">
                    {[1, 2, 3].map(s => (
                      <span key={s} className={s <= stars ? 'opacity-100' : 'opacity-30'}>★</span>
                    ))}
                  </span>
                )}
              </motion.button>
            )
          })}
        </div>
      </div>
    </main>
  )
}
