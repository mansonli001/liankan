import type { Metadata } from 'next'
import { ZCOOL_KuaiLe, Space_Mono } from 'next/font/google'
import './globals.css'
import HowToPlayModal from '@/components/HowToPlayModal'

const zcool = ZCOOL_KuaiLe({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-zcool',
  display: 'swap',
})

const spaceMono = Space_Mono({
  weight: ['400', '700'],
  subsets: ['latin'],
  variable: '--font-space-mono',
  display: 'swap',
})

export const metadata: Metadata = {
  title: '拾光连连看',
  description: '集齐年代词条，打捞岁月星光',
  openGraph: {
    title: '拾光连连看',
    description: '集齐年代词条，打捞岁月星光',
    url: 'https://liankan.starfluxes.com',
  }
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" className={`${zcool.variable} ${spaceMono.variable}`}>
      <body className="scanlines">
        {children}
        <HowToPlayModal />
      </body>
    </html>
  )
}
