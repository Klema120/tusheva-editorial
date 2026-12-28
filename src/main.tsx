import { lazy, Suspense, useLayoutEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes, Link, useLocation } from 'react-router-dom'
import { gsap } from 'gsap'
import C from './config.json'
import Home from './Home'
import './styles.css'

const Case = lazy(() => import('./Case'))
const Comparison = lazy(() => import('./Comparison'))
for (const [k, v] of Object.entries(C.palette)) document.documentElement.style.setProperty('--' + k, v)
if (!C.features.motion) document.documentElement.classList.add('still')
history.scrollRestoration = 'manual'

function App() {
  const loc = useLocation()
  const path = loc.pathname.replace(/\/$/, '')
  useLayoutEffect(() => {
    const project = C.projects.find((p) => path === '/projects/' + p.id)
    document.title =
      (project?.name || (path === '/comparison' ? C.copy.compareTitle : C.copy.intro)) + ' — ' + C.brand
    const media = gsap.matchMedia()
    if (C.features.motion)
      media.add('(prefers-reduced-motion: no-preference)', () => {
        const io = new IntersectionObserver(
          (items) => {
            for (const entry of items)
              if (entry.isIntersecting) {
                io.unobserve(entry.target)
                const photo = entry.target.classList.contains('reveal')
                gsap.fromTo(
                  entry.target,
                  photo ? { clipPath: 'inset(0 0 100% 0)' } : { autoAlpha: 0, y: 22 },
                  {
                    ...(photo ? { clipPath: 'inset(0 0 0% 0)' } : {}),
                    autoAlpha: 1,
                    y: 0,
                    duration: photo ? 0.86 : 0.68,
                    ease: 'power3.out',
                    clearProps: 'clipPath,opacity,visibility,transform',
                  },
                )
              }
          },
          { rootMargin: '0px 0px 5% 0px' },
        )
        document.querySelectorAll('.reveal,.rise').forEach((el) => io.observe(el))
        return () => io.disconnect()
      })
    return () => media.revert()
  }, [path])
  useLayoutEffect(() => {
    const target = loc.hash && document.getElementById(loc.hash.slice(1))
    if (target)
      target.scrollIntoView({
        behavior:
          C.features.motion && !matchMedia('(prefers-reduced-motion: reduce)').matches
            ? 'smooth'
            : 'instant',
      })
    else window.scrollTo({ top: 0, behavior: 'instant' })
  }, [loc])
  return (
    <div id="top">
      <Link className="skip" to="#main">
        К содержанию
      </Link>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/projects/:id" element={<Case key={path} />} />
        <Route path="/comparison" element={<Comparison />} />
        <Route
          path="*"
          element={
            <main id="main" className="wrap section">
              <h1>Страница не найдена</h1>
              <Link className="btn" to="/">
                На главную
              </Link>
            </main>
          }
        />
      </Routes>
    </div>
  )
}
createRoot(document.getElementById('root')!).render(
  <BrowserRouter basename={import.meta.env.BASE_URL}>
    <Suspense
      fallback={
        <div className="loading" role="status">
          Загрузка…
        </div>
      }
    >
      <App />
    </Suspense>
  </BrowserRouter>,
)
