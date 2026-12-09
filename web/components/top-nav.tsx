'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { NavPendingProvider, NavProgress, useNavPending } from '@/components/nav-pending'

const LINKS = [
  { href: '/', label: 'Overview' },
  { href: '/dishes', label: 'Dishes' },
  { href: '/ingredients', label: 'Price book' },
  { href: '/suppliers', label: 'Suppliers' },
  { href: '/matrix', label: 'Menu matrix' },
  { href: '/insights', label: 'Cost drift' },
]

export function TopNav() {
  return (
    <NavPendingProvider>
      <TopNavFrame />
    </NavPendingProvider>
  )
}

function TopNavFrame() {
  const pathname = usePathname()
  const { pendingHref } = useNavPending()
  const navBusy = Boolean(pendingHref)

  return (
    <header className="sticky top-0 z-30 border-b-2 border-ink bg-paper">
      <NavProgress />
      <div className="mx-auto flex w-full max-w-[1200px] flex-wrap items-center gap-x-5 gap-y-2 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-baseline gap-2">
          <span className="font-display text-[20px] font-extrabold tracking-tightish">Mise</span>
          <span className="label hidden sm:inline">kitchen economics</span>
        </Link>
        <nav
          aria-busy={navBusy}
          style={{ pointerEvents: navBusy ? 'none' : undefined }}
          className="order-3 flex w-full flex-wrap items-center gap-x-1 gap-y-1 sm:order-2 sm:w-auto sm:flex-nowrap sm:gap-3"
        >
          {LINKS.map((link) => {
            const active = link.href === '/' ? pathname === '/' : pathname.startsWith(link.href)
            const pending = link.href === '/' ? pendingHref === '/' : Boolean(pendingHref && pendingHref.startsWith(link.href))
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? 'page' : undefined}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-pill px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.06em] transition-colors sm:px-3 sm:text-[12px] sm:tracking-label ${
                  active ? 'bg-ink text-paper' : 'text-soft hover:bg-saffron/40 hover:text-ink'
                } ${pending ? 'opacity-70' : ''}`}
              >
                {pending ? (
                  <span
                    aria-hidden
                    className="h-2.5 w-2.5 animate-spin rounded-full border-2 border-current border-t-transparent"
                  />
                ) : null}
                {link.label}
              </Link>
            )
          })}
        </nav>
      </div>
    </header>
  )
}
