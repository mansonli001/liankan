import PlayLevel from '@/components/PlayLevel'

interface Props {
  params: { level: string }
}

/**
 * 薄包装层：仅解析 levelNum 并以 key 强制 PlayLevel 在切关时全新挂载，
 * 从根上消除 /play/1 → /play/2 同动态段导航的状态串台 bug。
 */
export default function PlayPage({ params }: Props) {
  const levelNum = parseInt(params.level, 10) || 1
  return <PlayLevel key={levelNum} levelNum={levelNum} />
}
