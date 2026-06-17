'use client'
import { motion, AnimatePresence } from 'framer-motion'
import { useState, useEffect } from 'react'

export default function HowToPlayModal() {
  const [show, setShow] = useState(false)

  useEffect(() => {
    const seen = localStorage.getItem('liankan_seen_tutorial')
    if (!seen) {
      setShow(true)
    }
  }, [])

  const handleClose = () => {
    setShow(false)
    localStorage.setItem('liankan_seen_tutorial', 'true')
  }

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed inset-0 bg-ink/50 flex items-end justify-center z-50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleClose}
        >
          <motion.div
            className="bg-surface-container-lowest border-t-[3px] border-x-[3px] border-ink w-full max-w-[390px] p-8 pb-safe"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25 }}
            onClick={e => e.stopPropagation()}
          >
            {/* Logo */}
            <div className="flex justify-center mb-5">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 200 }}
                className="w-16 h-16 bg-primary border-[3px] border-ink shadow-pixel flex items-center justify-center"
              >
                <span className="text-2xl">🔗</span>
              </motion.div>
            </div>

            {/* 标题 */}
            <h2 className="text-pixel-xl font-pixel text-on-surface text-center mb-6 pixel-text-stroke">
              怎么玩？
            </h2>

            {/* 规则说明 */}
            <div className="space-y-3 mb-7">
              {[
                '16个词分成4组，每组有一个隐藏关联',
                '点击选中词块，选满4个后点「连接」',
                '猜错不扣机会，但差3个以上才扣',
                '共4次机会，全部用完游戏结束'
              ].map((rule, index) => {
                const bg = ['bg-difficulty-easy', 'bg-difficulty-medium', 'bg-difficulty-hard', 'bg-difficulty-hell'][index]
                // 金黄档（中等）用深字，其余用白字，保证序号清晰
                const fg = ['text-white', 'text-[#1a1a1a]', 'text-white', 'text-white'][index]
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-start gap-3"
                  >
                    <span className={`w-7 h-7 flex items-center justify-center text-pixel-sm font-mono border-2 border-ink flex-shrink-0 ${bg} ${fg}`}>
                      {index + 1}
                    </span>
                    <span className="text-sm text-on-surface font-body pt-1">{rule}</span>
                  </motion.div>
                )
              })}
            </div>

            {/* 难度颜色说明 */}
            <div className="bg-surface-container-high border-[3px] border-ink p-4 mb-7">
              <div className="text-pixel-sm font-mono text-on-surface-variant tracking-widest uppercase mb-3 text-center">
                难度等级
              </div>
              <div className="flex justify-around">
                {[
                  { color: 'bg-difficulty-easy', text: 'text-white', label: '简单' },
                  { color: 'bg-difficulty-medium', text: 'text-[#1a1a1a]', label: '中等' },
                  { color: 'bg-difficulty-hard', text: 'text-white', label: '较难' },
                  { color: 'bg-difficulty-hell', text: 'text-white', label: '地狱' },
                ].map((level, index) => (
                  <motion.div
                    key={index}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.4 + index * 0.1 }}
                    className="flex flex-col items-center"
                  >
                    <div className={`w-10 h-10 ${level.color} border-2 border-ink shadow-pixel-sm flex items-center justify-center`}>
                      <span className={`text-pixel-sm font-mono ${level.text}`}>L{index + 1}</span>
                    </div>
                    <span className="text-xs text-on-surface-variant mt-2 font-body">{level.label}</span>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* 开始按钮 */}
            <motion.button
              type="button"
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.8 }}
              onClick={handleClose}
              className="w-full py-4 bg-primary text-on-primary font-pixel text-pixel-lg border-[3px] border-ink shadow-pixel pixel-shadow-active"
            >
              开始挑战
            </motion.button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
