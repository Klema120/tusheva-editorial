import { useEffect, useRef, useState, type ReactNode, type TouchEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ArrowUpRight, ArrowUp, Columns2, X } from 'lucide-react'
import C from './config.json'

export const url = (path: string) => import.meta.env.BASE_URL + path
export const pad = (n: number) => String(n).padStart(2, '0')
export function Photo({
  id,
  eager = false,
  sizes = '(max-width: 760px) 100vw, 55vw',
}: {
  id: number
  eager?: boolean
  sizes?: string
}) {
  const [key, , alt] = C.photos[id]
  const src = (n: number) => url('images/' + key + '-' + n + '.webp')
  return (
    <img
      alt={alt}
      src={src(1280)}
      srcSet={[640, 1280, 2000].map((n) => src(n) + ' ' + n + 'w').join(', ')}
      sizes={sizes}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : 'auto'}
      draggable={false}
    />
  )
}
export function Credit({ id, short = false }: { id: number; short?: boolean }) {
  const [key, name] = C.photos[id]
  return (
    <a
      className="credit"
      href={'https://unsplash.com/photos/' + key}
      target="_blank"
      rel="noreferrer"
      title={name + ' / Unsplash'}
    >
      {short ? 'Демо' : name} · Unsplash
    </a>
  )
}
export function Brand() {
  return (
    <Link to="/" className="brand" title="На главную">
      {C.brand} <small>{C.signature}</small>
    </Link>
  )
}
export function External({
  href,
  children,
  className,
}: {
  href: string
  children: ReactNode
  className?: string
}) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className={className}>
      {children}
      <ArrowUpRight size={17} />
    </a>
  )
}
export function Discuss({ className = 'text-link' }: { className?: string }) {
  return (
    <Link className={className} to="/#contact">
      {C.copy.discuss}
      <ArrowUpRight size={19} />
    </Link>
  )
}
export function Header() {
  const [open, toggle] = useState(false)
  const [small, compact] = useState(false)
  const menu = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const scroll = () => compact(window.scrollY > 52)
    scroll()
    addEventListener('scroll', scroll, { passive: true })
    return () => removeEventListener('scroll', scroll)
  }, [])
  useEffect(() => {
    if (!open) return
    function close(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        toggle(false)
        menu.current?.focus()
      }
    }
    const mq = matchMedia('(min-width: 901px)')
    const collapse = () => toggle(false)
    mq.addEventListener('change', collapse)
    addEventListener('keydown', close)
    return () => {
      removeEventListener('keydown', close)
      mq.removeEventListener('change', collapse)
    }
  }, [open])
  return (
    <div className="head-slot">
      <header
        className={'mast' + (small ? ' compact' : '') + (open ? ' open' : '')}
        onClick={(e) => {
          if ((e.target as HTMLElement).closest('a')) toggle(false)
        }}
        onBlur={(e) => {
          if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) toggle(false)
        }}
      >
        <Brand />
        <Link className="btn compare-cta" to="/comparison" title="Сравнить версии сайта">
          <Columns2 size={18} aria-hidden="true" />
          {C.copy.compareButton}
        </Link>
        <Discuss className="btn outline top-cta" />
        <button
          className="menu"
          ref={menu}
          aria-expanded={open}
          aria-controls="primary"
          aria-label={open ? 'Закрыть меню' : 'Открыть меню'}
          onClick={() => toggle(!open)}
        >
          <span />
          <span />
        </button>
        <nav id="primary" aria-label="Основное меню">
          {Object.entries(C.nav).map(([id, label]) => (
            <Link key={id} to={'/#' + id}>
              {label}
            </Link>
          ))}
          {C.features.quiz && (
            <Link className="mobile-only" to="/#quiz">
              Пройти тест
            </Link>
          )}
        </nav>
        {open && (
          <button
            tabIndex={-1}
            aria-label="Свернуть меню"
            className="shade"
            onClick={() => toggle(false)}
          />
        )}
      </header>
    </div>
  )
}
export function Socials() {
  return (
    <div className="socials">
      <External href={C.source + '#contact'}>Все контакты Юлии</External>
      {Object.entries(C.socials).map(([label, href]) => (
        <External key={label} href={href}>
          {label}
        </External>
      ))}
    </div>
  )
}
export function Footer() {
  return (
    <footer className="site-end wrap">
      <div className="spread">
        <Brand />
        <nav aria-label="Нижнее меню">
          {Object.entries(C.nav).map(([id, label]) => (
            <Link key={id} to={'/#' + id}>
              {label}
            </Link>
          ))}
          {C.features.quiz && <Link to="/#quiz">Тест</Link>}
        </nav>
        <Link to="#top" className="round" aria-label="Наверх">
          <ArrowUp />
        </Link>
      </div>
      <div className="spread">
        <span>
          {C.designer} · {C.cities}
        </span>
        <span>Демонстрационная концепция · Иллюстрации с Unsplash</span>
      </div>
    </footer>
  )
}
export function Arrows({ move }: { move: (by: number) => void }) {
  return (
    <div className="arrows">
      {[-1, 1].map((n) => (
        <button
          key={n}
          className="round"
          aria-label={n === 1 ? 'Следующий кадр' : 'Предыдущий кадр'}
          onClick={() => move(n)}
        >
          {n === 1 ? <ArrowRight /> : <ArrowLeft />}
        </button>
      ))}
    </div>
  )
}
export function useSwipe(move: (by: number) => void) {
  const pos = useRef([0, 0])
  return {
    onTouchStart: (e: TouchEvent) => {
      pos.current = [e.touches[0].clientX, e.touches[0].clientY]
    },
    onTouchEnd: (e: TouchEvent) => {
      const x = pos.current[0] - e.changedTouches[0].clientX,
        y = pos.current[1] - e.changedTouches[0].clientY
      if (Math.abs(x) > 46 && Math.abs(x) > Math.abs(y) * 1.5) move(Math.sign(x))
    },
  }
}
export function Viewer({
  children,
  move,
  close,
  label,
  caption,
}: {
  children: ReactNode
  move: (by: number) => void
  close: () => void
  label: string
  caption: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current!
    d.showModal()
    return () => d.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={label}
      onCancel={close}
      className="viewer"
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') move(1)
        if (e.key === 'ArrowLeft') move(-1)
      }}
    >
      <div className="spread">
        <span className="micro" aria-live="polite">
          {label}
        </span>
        <button onClick={close} className="round" aria-label="Закрыть просмотр">
          <X />
        </button>
      </div>
      <div className="viewframe" {...useSwipe(move)}>
        {children}
      </div>
      <div className="spread">
        <div className="caption">{caption}</div>
        <Arrows move={move} />
      </div>
    </dialog>
  )
}
