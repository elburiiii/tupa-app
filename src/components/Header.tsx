import type { ReactNode } from 'react'
import { cn } from '../lib/cn'
import { LanguageSwitch } from './LanguageSwitch'
import { ThemeToggle } from './ThemeToggle'

interface HeaderProps {
  logo: ReactNode
  children?: ReactNode
  /** On phones the bottom menu has these controls under Settings. */
  hasTabBar?: boolean
}

export function Header({ logo, children, hasTabBar = false }: HeaderProps) {
  return (
    <header className="relative z-10 mx-auto flex h-18 max-w-3xl items-center justify-between px-4 sm:px-6">
      <span className="text-lg font-bold tracking-tight text-ink-950">{logo}</span>
      <div className={cn('flex items-center gap-1', hasTabBar && 'max-sm:hidden')}>
        <LanguageSwitch />
        <ThemeToggle />
        {children}
      </div>
    </header>
  )
}
