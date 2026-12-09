import type { Metadata, Viewport } from 'next'
import { Bricolage_Grotesque, Inter } from 'next/font/google'
import './globals.css'
import { TopNav } from '@/components/top-nav'

const display = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font-display', display: 'swap' })
const body = Inter({ subsets: ['latin'], variable: '--font-body', display: 'swap' })

export const viewport: Viewport = {
  themeColor: '#F4F1EA',
}

export const metadata: Metadata = {
  title: 'Mise — recipe costing and menu margins',
  description:
    'Mise keeps recipe costs, supplier prices and menu margins in one place for a small restaurant group.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body className="min-h-screen">
        <TopNav />
        <main className="mx-auto w-full max-w-[1200px] px-4 pb-20 pt-6 sm:px-6">{children}</main>
        <footer className="border-t-2 border-ink bg-paper">
          <div className="mx-auto flex w-full max-w-[1200px] flex-wrap items-center justify-between gap-2 px-4 py-5 sm:px-6">
            <span className="label">Mise · demo data · Cairo</span>
            <span className="label">Next.js · MongoDB · Playwright · Storybook</span>
          </div>
        </footer>
      </body>
    </html>
  )
}
