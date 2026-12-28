import { useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowDown,
  ArrowUpRight,
  ArrowRight,
  Monitor,
  Smartphone,
  Maximize2,
  ChevronsLeftRight,
  ArrowUp,
} from 'lucide-react'
import C from './config.json'
import { Brand, External, Viewer, pad, url } from './common'
import './comparison.css'

const versions = ['Текущий сайт', 'Новая концепция']
const file = (size: string, side: number) =>
  url('comparison/' + (side ? 'after' : 'before') + '/' + size + '.png')
type Frame = { size: string; side: number }
type Open = (f: Frame) => void

function Pair({ size, open }: { size: string; open: Open }) {
  return (
    <div className={'pair pair-' + size}>
      {versions.map((name, side) => (
        <button className="thumb" key={name} onClick={() => open({ size, side })}>
          <img src={file(size, side)} alt={name} loading="lazy" />
          <span className="spread">
            {' '}
            {side ? 'Стало' : 'Было'} <Maximize2 size={16} />
          </span>
        </button>
      ))}
    </div>
  )
}
function Slider({ open }: { open: Open }) {
  const [mobile, change] = useState(false)
  const [split, set] = useState(50)
  const size = mobile ? '390' : '1440'
  return (
    <section className="compare" id="compare" aria-label="Сравнить версии">
      <div className="spread tools">
        <div className="device">
          {[false, true].map((m) => (
            <button
              key={String(m)}
              aria-pressed={mobile === m}
              onClick={() => {
                change(m)
                set(50)
              }}
            >
              {m ? <Smartphone size={17} /> : <Monitor size={18} />}
              {m ? 'Mobile' : 'Desktop'}
            </button>
          ))}
        </div>
        <button
          className="reset"
          onClick={() => open({ size: mobile ? '390' : '1920', side: split > 50 ? 0 : 1 })}
        >
          <Maximize2 size={17} />
          На весь экран
        </button>
      </div>
      <div className={mobile ? 'phone-preview' : ''}>
        <div className="divider" style={{ '--split': split + '%' } as CSSProperties}>
          {[1, 0].map((side) => (
            <img
              key={file(size, side)}
              src={file(size, side)}
              alt={versions[side]}
              width={mobile ? 390 : 1440}
              height={mobile ? 844 : 900}
              draggable="false"
            />
          ))}
          <span className="rail">
            <span>
              <ChevronsLeftRight />
            </span>
          </span>
          <input
            aria-label="Доля текущего сайта"
            aria-valuetext={split + '%'}
            value={split}
            min="0"
            max="100"
            step="1"
            type="range"
            onChange={(e) => set(+e.target.value)}
          />
        </div>
        <div className="spread flip">
          <button onClick={() => set(100)} aria-pressed={split === 100}>
            {versions[0]}
          </button>
          <button className="both" aria-pressed={split !== 0 && split !== 100} onClick={() => set(50)}>
            50 / 50
          </button>
          <button onClick={() => set(0)} aria-pressed={split === 0}>
            {versions[1]}
          </button>
        </div>
      </div>
      <p className="hint">Потяните разделитель или используйте стрелки на клавиатуре.</p>
    </section>
  )
}

export default function Comparison() {
  const [frame, setFrame] = useState<Frame | null>(null)
  const flip = () => setFrame((f) => f && { ...f, side: 1 - f.side })
  return (
    <div className="presentation">
      <header className="compare-header wrap spread">
        <Brand />
        <External href={C.source} className="text-link">
          Открыть оригинал
        </External>
      </header>
      <main id="main">
        <div className="wrap">
          <section className="pitch">
            <div className="rise">
              <p className="micro intro">{C.copy.compareLead}</p>
              <h1>{C.copy.compareTitle}</h1>
            </div>
            <div className="actions">
              <Link to="/" className="btn">
                Посмотреть концепцию
                <ArrowUpRight size={19} />
              </Link>
              <Link to="#compare" className="text-link">
                Сравнить версии
                <ArrowDown size={18} />
              </Link>
            </div>
          </section>
          <Slider open={setFrame} />
          <div className="pairs">
            {C.comparison.map(([heading, size, text], i) => (
              <section key={size} className="row">
                <div className="explain">
                  <p className="micro eyebrow">{pad(i + 1)} / 05</p>
                  <h2>{heading}</h2>
                  <p>{text}</p>
                </div>
                <Pair size={size} open={setFrame} />
              </section>
            ))}
          </div>
        </div>
        <section className="outro wrap section">
          <div className="rise">
            <h2>{C.copy.compareEnd}</h2>
            <p>{C.copy.compareNote}</p>
            <Link className="btn pale" to="/">
              Открыть новую концепцию
              <ArrowRight size={19} />
            </Link>
          </div>
        </section>
      </main>
      <footer className="site-end wrap">
        <div className="spread">
          <span>{C.designer} · Демонстрационная концепция</span>
          <Link to="#top" className="round" aria-label="Наверх">
            <ArrowUp size={19} />
          </Link>
        </div>
      </footer>
      {frame && (
        <Viewer
          close={() => setFrame(null)}
          move={flip}
          label={versions[frame.side]}
          caption={
            <button className="text-link" onClick={flip}>
              {versions[1 - frame.side]}
              <ArrowRight size={16} />
            </button>
          }
        >
          <img src={file(frame.size, frame.side)} alt={versions[frame.side]} />
        </Viewer>
      )}
    </div>
  )
}
