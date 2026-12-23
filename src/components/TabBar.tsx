import { useLayoutEffect, useRef, type MouseEvent, type PointerEvent, type ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { useLanguage } from '../i18n/useLanguage'

const DRAG_THRESHOLD_PX = 6
/** How long the lens stays lifted after the finger leaves, so a quick tap still shows it. */
const SETTLE_MS = 240

const ICONS = {
  contracts: <path d="M7 2.5A2.5 2.5 0 0 0 4.5 5v14A2.5 2.5 0 0 0 7 21.5h10a2.5 2.5 0 0 0 2.5-2.5V8.4a2 2 0 0 0-.6-1.4l-3.9-3.9a2 2 0 0 0-1.4-.6H7Zm1.9 8.6h6.2a.95.95 0 0 1 0 1.9H8.9a.95.95 0 0 1 0-1.9Zm0 4.2h3.7a.95.95 0 0 1 0 1.9H8.9a.95.95 0 0 1 0-1.9Z" />,
  add: <path d="M12 2.2a9.8 9.8 0 1 0 0 19.6 9.8 9.8 0 0 0 0-19.6Zm0 4.9c.6 0 1.05.45 1.05 1.05v2.8h2.8a1.05 1.05 0 0 1 0 2.1h-2.8v2.8a1.05 1.05 0 0 1-2.1 0v-2.8h-2.8a1.05 1.05 0 0 1 0-2.1h2.8v-2.8c0-.6.45-1.05 1.05-1.05Z" />,
  settings: <path d="M15.4 3.6a3.9 3.9 0 0 0-3.75 2.85H4.2a1.15 1.15 0 0 0 0 2.3h7.45a3.9 3.9 0 0 0 7.5 0h.65a1.15 1.15 0 0 0 0-2.3h-.65A3.9 3.9 0 0 0 15.4 3.6ZM8.6 12.6a3.9 3.9 0 0 0-3.75 2.85H4.2a1.15 1.15 0 0 0 0 2.3h.65a3.9 3.9 0 0 0 7.5 0h7.45a1.15 1.15 0 0 0 0-2.3h-7.45A3.9 3.9 0 0 0 8.6 12.6Z" />,
}

function Item({ icon, label }: { icon: ReactNode; label: string }) {
  return (
    <span className="tab-item flex flex-col items-center gap-0.5 text-xs font-semibold">
      <svg viewBox="0 0 24 24" aria-hidden fill="currentColor" fillRule="evenodd" className="size-6.5">{icon}</svg>
      {label}
    </span>
  )
}

/**
 * Floating menu at the bottom of the screen on phones. Tap a tab, or press and
 * slide along the bar. The lens is moved with CSS variables (see .tab-bar), so
 * dragging doesn't re-render anything and a new tap can interrupt a movement.
 */
export function TabBar() {
  const { t } = useLanguage()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const bar = useRef<HTMLElement>(null)
  const press = useRef<{ startX: number; dragging: boolean } | null>(null)
  const skipClick = useRef(false)
  const settle = useRef(0)

  const tabs = [
    { to: '/', label: t.tabs.contracts, icon: ICONS.contracts, open: pathname === '/' || (pathname.startsWith('/contracts/') && pathname !== '/contracts/new') },
    { to: '/contracts/new', label: t.tabs.add, icon: ICONS.add, open: pathname === '/contracts/new' || pathname === '/upload' },
    { to: '/settings', label: t.tabs.settings, icon: ICONS.settings, open: pathname === '/settings' },
  ]
  const index = Math.max(0, tabs.findIndex((tab) => tab.open))
  const last = tabs.length - 1

  const moveTo = (position: number) => bar.current?.style.setProperty('--x', String(position))

  useLayoutEffect(() => {
    moveTo(index)
  }, [index])
  useLayoutEffect(() => () => clearTimeout(settle.current), [])

  /** Where the finger is, counted in tabs. It gives a little past either end. */
  function positionAt(clientX: number): number {
    const box = bar.current!.getBoundingClientRect()
    const raw = ((clientX - box.left) / box.width) * tabs.length - 0.5
    if (raw < 0) return Math.max(raw * 0.15, -0.08)
    if (raw > last) return Math.min(last + (raw - last) * 0.15, last + 0.08)
    return raw
  }
  const nearest = (clientX: number) => Math.min(last, Math.max(0, Math.round(positionAt(clientX))))

  function onPointerDown(event: PointerEvent) {
    if (event.button !== 0) return
    clearTimeout(settle.current)
    skipClick.current = false
    press.current = { startX: event.clientX, dragging: false }
    bar.current!.dataset.lifted = ''
    moveTo(nearest(event.clientX))
  }

  function onPointerMove(event: PointerEvent) {
    if (!press.current) return
    if (!press.current.dragging) {
      if (Math.abs(event.clientX - press.current.startX) < DRAG_THRESHOLD_PX) return
      press.current.dragging = true
      bar.current!.setPointerCapture(event.pointerId)
      bar.current!.dataset.dragging = ''
    }
    moveTo(positionAt(event.clientX))
  }

  function release(target: number) {
    press.current = null
    delete bar.current!.dataset.dragging
    moveTo(target)
    settle.current = window.setTimeout(() => delete bar.current?.dataset.lifted, SETTLE_MS)
  }

  function onPointerUp(event: PointerEvent) {
    if (!press.current) return
    const { dragging } = press.current
    const target = nearest(event.clientX)
    release(target)
    // A tap is handled by the link itself.
    if (dragging) {
      skipClick.current = true
      if (target !== index) navigate(tabs[target].to)
    }
  }

  function onClickCapture(event: MouseEvent) {
    if (!skipClick.current) return
    skipClick.current = false
    event.preventDefault()
    event.stopPropagation()
  }

  return (
    <nav
      ref={bar}
      aria-label={t.tabs.label}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={() => press.current && release(index)}
      onPointerLeave={() => press.current && !press.current.dragging && release(index)}
      onClickCapture={onClickCapture}
      className="tab-bar fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-20 mx-auto h-17 max-w-md sm:hidden"
    >
      <div className="grid h-full grid-cols-3 text-ink-900">
        {tabs.map(({ to, label, icon, open }) => (
          <Link key={to} to={to} draggable={false} aria-current={open ? 'page' : undefined} className="grid place-items-center rounded-full">
            <Item icon={icon} label={label} />
          </Link>
        ))}
      </div>
      <span aria-hidden className="tab-lens" />
      {/* The same tabs in the accent colour, visible only through the lens. */}
      <div aria-hidden className="tab-through absolute inset-0 grid grid-cols-3 text-accent">
        {tabs.map(({ to, label, icon }) => (
          <span key={to} className="grid place-items-center"><Item icon={icon} label={label} /></span>
        ))}
      </div>
    </nav>
  )
}
