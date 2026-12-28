import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDown, ArrowRight, ArrowUpRight, Plus } from 'lucide-react'
import { gsap } from 'gsap'
import C from './config.json'
import { Arrows, Credit, Discuss, External, Footer, Header, Photo, pad, useSwipe } from './common'
import { Studio, Brief } from './Interactive'

function Cover() {
  const [i, show] = useState(0)
  const move = (n: number) => show((k) => (k + n + C.slides.length) % C.slides.length)
  const layer = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!C.features.motion) return
    const m = gsap.matchMedia()
    m.add('(min-width: 901px) and (prefers-reduced-motion: no-preference)', () => {
      const shift = gsap.quickSetter(layer.current, 'y', 'px')
      const onScroll = () => shift(Math.min(window.scrollY, innerHeight) * 0.075)
      onScroll()
      addEventListener('scroll', onScroll, { passive: true })
      return () => {
        removeEventListener('scroll', onScroll)
        shift(0)
      }
    })
    return () => m.revert()
  }, [])
  return (
    <section className="cover" aria-label="Обложка">
      <div className="cover-type">
        <div className="rise">
          <p className="micro intro">{C.copy.intro}</p>
          <h1>
            {C.copy.hero[0]}
            <br />
            <em>{C.copy.hero[1]}</em>
          </h1>
          <div className="actions">
            <Link to="/#projects" className="btn">
              {C.copy.view}
              <ArrowRight size={21} />
            </Link>
            <Discuss />
          </div>
        </div>
        <Link to="/#projects" className="scroll micro">
          <ArrowDown size={20} />
          Листайте вниз
        </Link>
      </div>
      <div
        className="carousel"
        aria-label="Подборка интерьеров"
        aria-roledescription="Карусель"
        {...useSwipe(move)}
      >
        <div className="layer" ref={layer}>
          <div key={i} className="slide">
            <Photo
              id={C.slides[i]}
              eager
              sizes={C.slides[i] === 0 ? '165vw' : '(max-width:760px) 100vw, 65vw'}
            />
          </div>
        </div>
        <div className="slide-controls">
          <div className="counter" aria-live="polite">
            {pad(i + 1)}
            <span>
              <b style={{ width: ((i + 1) / C.slides.length) * 100 + '%' }} />
            </span>
            {pad(C.slides.length)}
          </div>
          <Credit id={C.slides[i]} short />
          <Arrows move={move} />
        </div>
      </div>
    </section>
  )
}
function Projects() {
  return (
    <section className="projects wrap section" id="projects">
      <div className="section-head rise">
        <div>
          <p className="eyebrow micro">01 / Портфолио</p>
          <h2>{C.copy.selected}</h2>
        </div>
        <p className="aside">{C.copy.disclaimer}</p>
      </div>
      <div className="gallery-grid">
        {C.projects.map((p, i) => (
          <Link key={p.id} className="project" to={'/projects/' + p.id}>
            <div className="picture reveal">
              <Photo id={p.photos[0]} />
            </div>
            <div className="project-desc">
              <div>
                <div className="micro">
                  {pad(i + 1)} &nbsp; / &nbsp; {p.type} · {p.tag}
                </div>
                <h3>{p.name}</h3>
              </div>
              <ArrowUpRight size={32} />
            </div>
          </Link>
        ))}
      </div>
      <div className="archive">
        <p className="micro">Ещё на сайте Юлии</p>
        {C.archive.map(([name, id, type]) => (
          <External className="archive-link" key={id} href={C.source + 'projects/' + id + '/'}>
            <span>{name}</span>
            <small>{type}</small>
          </External>
        ))}
      </div>
    </section>
  )
}
function About() {
  return (
    <section className="about wrap section" id="about">
      <figure>
        <div className="picture reveal">
          <Photo id={12} />
        </div>
        <figcaption>
          <Credit id={12} />
        </figcaption>
      </figure>
      <div className="rise">
        <p className="micro eyebrow">02 / Обо мне</p>
        <h2>{C.designer}</h2>
        <blockquote>«{C.copy.quote}»</blockquote>
        <p>{C.copy.about}</p>
        <p>{C.copy.aboutMore}</p>
        <div className="actions">
          <Discuss />
          <External className="text-link" href={C.video}>
            Видео о подходе
          </External>
        </div>
      </div>
    </section>
  )
}
function Services() {
  return (
    <section className="services wrap section" id="services">
      <div>
        <p className="micro eyebrow">03 / Виды работ</p>
        <h2>{C.copy.services}</h2>
      </div>
      <div className="list">
        {C.services.map(([name, body], i) => (
          <details key={name}>
            <summary>
              <span className="micro">{pad(i + 1)}</span>
              {name}
              <Plus size={27} />
            </summary>
            <p>{body}</p>
          </details>
        ))}
      </div>
    </section>
  )
}
export default function Home() {
  return (
    <>
      <Header />
      <main id="main">
        <Cover />
        <Projects />
        <About />
        <Services />
        {C.features.studio && <Studio />}
        <Brief />
      </main>
      <Footer />
    </>
  )
}
