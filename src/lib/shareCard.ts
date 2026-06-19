/**
 * 纯 Canvas 8-bit 风格成绩卡绘制 + 导出/保存
 * 零依赖：仅使用原生 Canvas API
 */

export interface ScoreCardData {
  chapter: number
  chapterName: string
  level: number
  theme: string
  stars: number
  timeSeconds: number
}

// 调色板（与 tailwind config 一致）
const C = {
  bg: '#fff8f7',
  primary: '#6a0109',
  onPrimary: '#ffffff',
  ink: '#000000',
  onSurface: '#251917',
  onSurfaceVariant: '#58413f',
  surfaceVariant: '#f4dddb',
  surfaceContainerHigh: '#fae3e0',
  starOn: '#eab308',
  starOff: '#dfbfbc',
}

const W = 750
const H = 1050

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.beginPath()
  ctx.rect(x, y, w, h)
  ctx.closePath()
}

function drawStar(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number, fill: string) {
  const spikes = 5
  const outer = size
  const inner = size * 0.4
  ctx.save()
  ctx.translate(cx, cy)
  ctx.beginPath()
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? outer : inner
    const angle = (Math.PI / spikes) * i - Math.PI / 2
    const x = Math.cos(angle) * r
    const y = Math.sin(angle) * r
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.closePath()
  ctx.fillStyle = fill
  ctx.fill()
  ctx.strokeStyle = C.ink
  ctx.lineWidth = 4
  ctx.stroke()
  ctx.restore()
}

/**
 * 在内存中绘制 8-bit 风格成绩卡，返回 PNG Blob
 */
export async function drawScoreCard(data: ScoreCardData): Promise<Blob> {
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!

  // 1. 米色底
  ctx.fillStyle = C.bg
  ctx.fillRect(0, 0, W, H)

  // 2. 外框（纯黑粗边）
  ctx.strokeStyle = C.ink
  ctx.lineWidth = 6
  roundRect(ctx, 12, 12, W - 24, H - 24)
  ctx.stroke()

  // 3. 标题栏（暗红实色 + 黑硬边）
  ctx.fillStyle = C.primary
  ctx.fillRect(30, 30, W - 60, 90)
  ctx.strokeStyle = C.ink
  ctx.lineWidth = 4
  roundRect(ctx, 30, 30, W - 60, 90)
  ctx.stroke()

  ctx.fillStyle = C.onPrimary
  ctx.font = 'bold 42px "PingFang SC", "Microsoft YaHei", sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('拾 光 连 连 看', W / 2, 75)

  // 4. 通关 trophy emoji
  ctx.font = '72px sans-serif'
  ctx.fillText('🏆', W / 2, 180)

  // 5. 章节关卡信息条
  const chapterLabel = `第${data.chapter}章 · 第${data.level}关`
  ctx.fillStyle = C.surfaceContainerHigh
  ctx.fillRect(60, 230, W - 120, 50)
  ctx.strokeStyle = C.ink
  ctx.lineWidth = 3
  roundRect(ctx, 60, 230, W - 120, 50)
  ctx.stroke()

  ctx.fillStyle = C.onSurfaceVariant
  ctx.font = 'bold 22px "PingFang SC", "Microsoft YaHei", sans-serif'
  ctx.fillText(chapterLabel, W / 2, 255)

  // 6. 主题文字
  ctx.fillStyle = C.onSurface
  ctx.font = 'bold 36px "PingFang SC", "Microsoft YaHei", sans-serif'
  // 长主题截断
  const maxWidth = W - 120
  let displayTheme = data.theme
  if (ctx.measureText(displayTheme).width > maxWidth) {
    while (ctx.measureText(displayTheme + '…').width > maxWidth && displayTheme.length > 2) {
      displayTheme = displayTheme.slice(0, -1)
    }
    displayTheme += '…'
  }
  ctx.fillText(displayTheme, W / 2, 320)

  // 7. 章节名
  ctx.fillStyle = C.onSurfaceVariant
  ctx.font = 'bold 20px "PingFang SC", "Microsoft YaHei", sans-serif'
  ctx.fillText(data.chapterName, W / 2, 365)

  // 8. 三颗星
  const starY = 460
  const starSize = 55
  const starGap = 90
  for (let i = 0; i < 3; i++) {
    const x = W / 2 - starGap + i * starGap
    const isActive = i < data.stars
    // 星块底框
    ctx.fillStyle = isActive ? C.primary : C.surfaceVariant
    ctx.fillRect(x - 40, starY - 40, 80, 80)
    ctx.strokeStyle = C.ink
    ctx.lineWidth = 4
    roundRect(ctx, x - 40, starY - 40, 80, 80)
    ctx.stroke()
    // 星形
    drawStar(ctx, x, starY, starSize * 0.7, isActive ? C.starOn : C.starOff)
  }

  // 9. 星级评价文字
  const ratingText = data.stars === 3 ? '完美通关！零失误！' : data.stars === 2 ? '太棒了！仅1次失误' : '通关成功！'
  ctx.fillStyle = C.onSurface
  ctx.font = 'bold 28px "PingFang SC", "Microsoft YaHei", sans-serif'
  ctx.fillText(ratingText, W / 2, 560)

  // 10. 用时
  const mins = Math.floor(data.timeSeconds / 60)
  const secs = data.timeSeconds % 60
  const timeStr = `用时 ${mins} 分 ${secs} 秒`

  ctx.fillStyle = C.surfaceContainerHigh
  ctx.fillRect(100, 610, W - 200, 56)
  ctx.strokeStyle = C.ink
  ctx.lineWidth = 3
  roundRect(ctx, 100, 610, W - 200, 56)
  ctx.stroke()

  ctx.fillStyle = C.onSurfaceVariant
  ctx.font = 'bold 24px "PingFang SC", "Microsoft YaHei", sans-serif'
  ctx.fillText(timeStr, W / 2, 638)

  // 11. 分割线（像素风虚线）
  ctx.strokeStyle = C.onSurfaceVariant
  ctx.lineWidth = 2
  ctx.setLineDash([8, 8])
  ctx.beginPath()
  ctx.moveTo(60, 720)
  ctx.lineTo(W - 60, 720)
  ctx.stroke()
  ctx.setLineDash([])

  // 12. 品牌区域
  ctx.fillStyle = C.primary
  ctx.font = 'bold 28px "PingFang SC", "Microsoft YaHei", sans-serif'
  ctx.fillText('🎮 拾光连连看', W / 2, 770)

  ctx.fillStyle = C.onSurfaceVariant
  ctx.font = '18px "PingFang SC", "Microsoft YaHei", sans-serif'
  ctx.fillText('8-bit 像素复古连连看', W / 2, 805)

  // 13. 底部装饰条（像素格子）
  const stripeY = H - 60
  const stripeH = 30
  const cellW = 30
  const colors = [C.primary, C.starOn, '#15803d', '#ea580c']
  for (let x = 30; x < W - 30; x += cellW) {
    const idx = Math.floor((x - 30) / cellW) % colors.length
    ctx.fillStyle = colors[idx]
    ctx.fillRect(x, stripeY, cellW, stripeH)
  }
  ctx.strokeStyle = C.ink
  ctx.lineWidth = 3
  roundRect(ctx, 30, stripeY, W - 60, stripeH)
  ctx.stroke()

  // 14. 硬阴影装饰（左上角小方块）
  ctx.fillStyle = C.primary
  ctx.fillRect(30, 130, 8, 8)
  ctx.fillRect(42, 130, 8, 8)
  ctx.fillRect(30, 142, 8, 8)

  // 15. 右下角日期戳
  const now = new Date()
  const dateStr = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')}`
  ctx.fillStyle = C.onSurfaceVariant
  ctx.font = '16px "PingFang SC", "Microsoft YaHei", sans-serif'
  ctx.textAlign = 'right'
  ctx.fillText(dateStr, W - 50, H - 80)
  ctx.textAlign = 'center'

  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => {
      if (blob) resolve(blob)
      else reject(new Error('Canvas toBlob failed'))
    }, 'image/png')
  })
}

/**
 * 保存成绩卡到本地
 * 优先级：a[download] → navigator.share(files) → window.open(blobUrl) → 文本复制兜底
 */
export async function saveScoreCard(data: ScoreCardData): Promise<void> {
  const blob = await drawScoreCard(data)
  const url = URL.createObjectURL(blob)
  const filename = `liankan-ch${data.chapter}-lv${String(data.level).padStart(3, '0')}.png`

  try {
    // Path A: <a download>（桌面 Chrome / Android Chrome）
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.style.display = 'none'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)

    // 给浏览器一点时间发起下载再释放
    setTimeout(() => URL.revokeObjectURL(url), 3000)
    return
  } catch {
    // 继续回退
  }

  // Path B: navigator.share({ files })（iOS Safari / 支持文件分享的浏览器）
  const nav = navigator as Navigator & { canShare?: (data?: ShareData) => boolean; share?: (data?: ShareData) => Promise<void> }
  if (nav.share && nav.canShare) {
    const file = new File([blob], filename, { type: 'image/png' })
    const shareData: ShareData = { files: [file], title: '拾光连连看成绩', text: `通关第${data.chapter}章第${data.level}关，获得${data.stars}颗星！` }
    if (nav.canShare(shareData)) {
      try {
        await nav.share(shareData)
        setTimeout(() => URL.revokeObjectURL(url), 3000)
        return
      } catch {
        // 用户取消或失败，继续回退
      }
    }
  }

  // Path C: window.open(blobUrl)（长按保存图片）
  try {
    window.open(url, '_blank')
    setTimeout(() => URL.revokeObjectURL(url), 10000)
    return
  } catch {
    // 继续回退
  }

  // Path D: 文本复制兜底（永远有结果）
  URL.revokeObjectURL(url)
  const text = `我在拾光连连看中通关了第${data.chapter}章第${data.level}关「${data.theme}」，获得了${data.stars}颗星！`
  try {
    await navigator.clipboard.writeText(text)
    alert('成绩已复制到剪贴板，快去分享吧！')
  } catch {
    alert(`我在拾光连连看中通关了第${data.chapter}章第${data.level}关，获得了${data.stars}颗星！`)
  }
}
