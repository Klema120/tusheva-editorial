import { useState, type FormEvent } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Copy, RotateCcw } from 'lucide-react'
import { Link } from 'react-router-dom'
import C from './config.json'
import { Credit, Photo, Socials, url, pad } from './common'

const variants = [
  ['Стены', 'Песочный', 'Шалфей', '#d8c3a9', '#818c79'],
  ['Пол', 'Дуб', 'Известняк', '#b37e4b', '#c4c0b9'],
  ['Диван', 'Лён', 'Терракота', '#dfd8c9', '#ad6249'],
  ['Свет', 'Дневной', 'Вечерний', '#f9f8ef', '#dfae69'],
]
export function Studio() {
  const [values, set] = useState([0, 0, 0, 0])
  const file = values.join('')
  const description = values.map((v, i) => variants[i][0] + ' — ' + variants[i][v + 1]).join(', ')
  return (
    <section className="studio wrap section" id="studio">
      <div className="studio-image">
        <img src={url('studio/' + file + '.webp')} loading="lazy" alt={description} />
      </div>
      <div>
        <p className="micro eyebrow">Эксперимент / 3D-эскиз</p>
        <h2>{C.copy.studio}</h2>
        {variants.map(([title, a, b, c, d], i) => (
          <fieldset key={title}>
            <legend>{title}</legend>
            <div>
              {[a, b].map((label, j) => (
                <button
                  key={label}
                  aria-pressed={values[i] === j}
                  onClick={() => set(values.map((k, x) => (x === i ? j : k)))}
                >
                  <span style={{ background: j ? d : c }} />
                  {label}
                </button>
              ))}
            </div>
          </fieldset>
        ))}
        <button className="reset" onClick={() => set([0, 0, 0, 0])}>
          <RotateCcw size={15} />
          Исходный вариант
        </button>
      </div>
    </section>
  )
}

type Draft = { room: string; area: string; note: string }
const empty = { room: '', area: '', note: '' }
const blank = ['', '', '', '', '']
function Quiz({ transfer }: { transfer: (d: Draft) => void }) {
  const [step, go] = useState(-1)
  const [answers, write] = useState(blank)
  const [message, setMessage] = useState('')
  const [room, style, area, when, wish] = answers
  const note = [
    'Стиль — ' + style + '.',
    'Начало работ — ' + when.toLowerCase() + '.',
    wish.trim() ? 'Пожелания — ' + wish.trim() : '',
  ]
    .filter(Boolean)
    .join('\n')
  const result = room + (area ? ', ' + area + ' м²' : '') + '.\n' + note
  const choose = (v: string) => write(answers.map((s, i) => (i === step ? v : s)))
  const options = [C.rooms, C.styles, [], C.timeline, []]
  const next = (e: FormEvent) => {
    e.preventDefault()
    go(step + 1)
  }
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(result)
      setMessage('Скопировано')
    } catch {
      setMessage('Выделите текст выше и скопируйте вручную')
    }
  }
  return (
    <section className="quiz wrap section" id="quiz">
      <div className="quiz-inner">
        <p className="micro eyebrow">
          Тест / {step < 0 ? 'Пять вопросов' : step === 5 ? 'Ваш результат' : pad(step + 1) + ' из 05'}
        </p>
        <div aria-live="polite">
          {step === -1 ? (
            <>
              <h2>{C.copy.quiz}</h2>
              <p>{C.copy.quizLead}</p>
              <button className="btn" onClick={() => go(0)}>
                Пройти тест
                <ArrowRight size={20} />
              </button>
            </>
          ) : step === 5 ? (
            <>
              <h2>Ваш запрос</h2>
              <p className="result">{result}</p>
              <p>{C.advice[C.styles.indexOf(style)]}</p>
              <div className="actions">
                <Link to="/#contact" className="btn" onClick={() => transfer({ room, area, note })}>
                  Перенести в форму
                  <ArrowUpRight size={18} />
                </Link>
                <button className="text-link" onClick={copy}>
                  <Copy size={16} />
                  Копировать
                </button>
              </div>
              <div role="status">{message}</div>
              <button
                className="reset"
                onClick={() => {
                  go(0)
                  write(blank)
                  setMessage('')
                }}
              >
                <RotateCcw size={16} />
                Пройти заново
              </button>
            </>
          ) : (
            <form onSubmit={next} key={step}>
              <h3 id="question">{C.questions[step]}</h3>
              {step === 2 ? (
                <input
                  aria-labelledby="question"
                  type="number"
                  min="1"
                  max="99999"
                  inputMode="numeric"
                  placeholder="Площадь, м²"
                  required
                  value={area}
                  onChange={(e) => choose(e.target.value)}
                />
              ) : step === 4 ? (
                <textarea
                  aria-labelledby="question"
                  value={wish}
                  maxLength={700}
                  placeholder="Например, отдельное рабочее место у окна"
                  onChange={(e) => choose(e.target.value)}
                />
              ) : (
                <div className="options">
                  {options[step].map((x) => (
                    <button
                      type="button"
                      onClick={() => choose(x)}
                      key={x}
                      aria-pressed={answers[step] === x}
                    >
                      {x}
                    </button>
                  ))}
                </div>
              )}
              <div className="actions">
                <button type="button" className="reset" onClick={() => go(step - 1)}>
                  <ArrowLeft size={17} />
                  Назад
                </button>
                <button className="btn" type="submit" disabled={!answers[step] && step !== 4}>
                  {step === 4 ? 'Показать результат' : 'Далее'}
                  <ArrowRight size={18} />
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
      <figure>
        <div className="picture reveal">
          <Photo id={6} />
        </div>
        <figcaption>
          <Credit id={6} />
        </figcaption>
      </figure>
    </section>
  )
}
export function Brief() {
  const [draft, setDraft] = useState(empty)
  const [done, confirm] = useState(false)
  const change = (d: Partial<Draft>) => setDraft({ ...draft, ...d })
  return (
    <>
      {C.features.quiz && (
        <Quiz
          transfer={(d) => {
            setDraft(d)
            confirm(false)
          }}
        />
      )}
      <section id="contact" className="contact wrap section">
        <div>
          <p className="micro eyebrow">04 / Контакты</p>
          <h2>{C.copy.contact}</h2>
          <Socials />
        </div>
        <form
          className="form"
          autoComplete="off"
          onSubmit={(e) => {
            e.preventDefault()
            confirm(true)
          }}
          onChange={() => confirm(false)}
        >
          <label className="wide">
            Имя
            <input required placeholder="Как к вам обращаться" maxLength={80} pattern=".*\S.*" />
          </label>
          <label>
            Тип помещения
            <select value={draft.room} onChange={(e) => change({ room: e.target.value })} required>
              <option value="">Выберите тип</option>
              {C.rooms.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <label>
            Примерная площадь, м²
            <input
              type="number"
              min="1"
              max="99999"
              placeholder="Например, 85"
              inputMode="numeric"
              value={draft.area}
              onChange={(e) => change({ area: e.target.value })}
            />
          </label>
          <label className="wide">
            Способ связи
            <select required defaultValue="">
              <option value="">Как вам удобнее связаться</option>
              {C.contactMethods.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <label className="wide">
            Комментарий
            <textarea
              placeholder="Расскажите о вашем пространстве"
              value={draft.note}
              maxLength={1500}
              onChange={(e) => change({ note: e.target.value })}
            />
          </label>
          <div className="wide">
            <button className="btn pale" type="submit">
              {done ? (
                <>
                  <Check size={18} />
                  Готово
                </>
              ) : (
                <>
                  {C.copy.discuss}
                  <ArrowUpRight size={18} />
                </>
              )}
            </button>
            <p role="status">{done ? 'Демонстрационный режим. Данные не отправлены.' : C.copy.demo}</p>
          </div>
        </form>
      </section>
    </>
  )
}
