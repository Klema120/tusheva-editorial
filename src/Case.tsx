import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Maximize2 } from 'lucide-react'
import { Footer, Header, Discuss, External, Viewer, Credit, Photo, pad } from './common'
import C from './config.json'

export default function Case() {
  const { id } = useParams()
  const [frame, setFrame] = useState(-1)
  const index = C.projects.findIndex((p) => p.id === id)
  const p = C.projects[index],
    next = C.projects[(index + 1) % C.projects.length]
  if (!p) return <Navigate to="/#projects" replace />
  const move = (n: number) => setFrame((f) => (f + n + p.photos.length) % p.photos.length)
  function shot(i: number) {
    return (
      <button
        className="expand-photo"
        onClick={() => setFrame(i)}
        aria-label={'Открыть иллюстрацию ' + (i + 1)}
      >
        <Photo
          id={p.photos[i]}
          sizes={i === 0 || i === p.photos.length - 1 ? '95vw' : undefined}
          eager={i === 0}
        />
        <span className="round">
          <Maximize2 size={19} />
        </span>
      </button>
    )
  }
  return (
    <>
      <Header />
      <main id="main" className="case wrap">
        <div className="case-top rise">
          <Link to="/#projects" className="back">
            <ArrowLeft size={18} />
            Все проекты
          </Link>
          <div className="spread">
            <h1>{p.name}</h1>
            <p className="micro">
              {pad(index + 1)} / {p.type} · {p.tag}
            </p>
          </div>
          <div className="spread case-note">
            <span>Иллюстрации для макета с Unsplash. Оригиналы доступны на сайте Юлии.</span>
            <External href={C.source + 'projects/' + id + '/'}>Оригинальная галерея</External>
          </div>
        </div>
        <div className="case-cover reveal">{shot(0)}</div>
        <div className="story">
          <div>
            <h2>{p.lead}</h2>
            <p>{p.text}</p>
          </div>
          <dl>
            {[
              ['Объект', p.type],
              ['Особенности', p.tag],
              ['Палитра', p.detail],
              ['На сайте Юлии', p.count],
            ].map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="section-head">
          <h2>В деталях</h2>
          <p className="aside">Визуальные ориентиры для макета. Иллюстрации разных авторов с Unsplash.</p>
        </div>
        <div className="case-grid">
          {p.photos.slice(1).map((photo, j) => (
            <figure key={photo}>
              <div className="reveal">{shot(j + 1)}</div>
              <figcaption className="spread">
                {pad(j + 2)} <Credit id={photo} />
              </figcaption>
            </figure>
          ))}
        </div>
        <div className="next spread">
          <Link to={'/projects/' + next.id}>
            <span className="micro">Следующий проект</span>
            <h3>
              {next.name}
              <ArrowRight />
            </h3>
          </Link>
          <Discuss className="btn" />
        </div>
        {frame >= 0 && (
          <Viewer
            close={() => setFrame(-1)}
            move={move}
            label={'Иллюстрация ' + pad(frame + 1) + ' / ' + pad(p.photos.length)}
            caption={<Credit id={p.photos[frame]} />}
          >
            <Photo key={frame} id={p.photos[frame]} sizes="100vw" eager />
          </Viewer>
        )}
      </main>
      <Footer />
    </>
  )
}
