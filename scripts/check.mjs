import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
const C = JSON.parse(await readFile('src/config.json', 'utf8'))
const base = (process.env.SITE_URL || 'http://127.0.0.1:5173/').replace(/\/?$/, '/')
const routes = ['', 'comparison', ...C.projects.map((p) => 'projects/' + p.id)]
const sizes = [
  [1920, 1080],
  [1440, 900],
  [1280, 800],
  [1024, 768],
  [768, 1024],
  [390, 844],
  [360, 800],
  [320, 760],
]
const issues = []
const b = await chromium.launch()
async function page(width, height, motion = false) {
  const p = await b.newPage({
    viewport: { width, height },
    locale: 'ru-RU',
    hasTouch: width < 800,
    isMobile: width < 600,
    reducedMotion: motion ? 'no-preference' : 'reduce',
  })
  p.setDefaultTimeout(5800)
  p.on('console', (m) => {
    if (['warning', 'error'].includes(m.type())) issues.push(m.text())
  })
  p.on('response', (r) => {
    if (r.status() >= 400) issues.push([r.status(), r.url()])
  })
  p.on('pageerror', (e) => issues.push(e.message))
  p.on('request', (req) => {
    if (req.method() !== 'GET' || (!req.url().startsWith(base) && !req.url().startsWith('data:')))
      issues.push(req.url())
  })
  return p
}
async function load(p, path = '') {
  await p.goto(base + path)
  await p.locator('h1').first().waitFor()
  await p.evaluate(() => document.fonts.ready)
}
const check = async (p) => {
  const errors = await p.evaluate(async () => {
    const errs = []
    for (const im of document.images) im.loading = 'eager'
    await Promise.all([...document.images].map((im) => im.decode().catch(() => errs.push(im.src))))
    if (document.documentElement.scrollWidth > innerWidth + 1)
      errs.push('Overflow ' + document.documentElement.scrollWidth)
    for (const el of document.querySelectorAll('a,button,input,select,textarea,h1,h2,h3,summary')) {
      if (!el.getClientRects().length) continue
      const r = el.getBoundingClientRect()
      if (r.right > innerWidth + 1 || r.left < -2) errs.push(el.outerHTML.slice(0, 100))
      if (
        el.tagName === 'A' &&
        el.hash &&
        el.pathname === location.pathname &&
        !document.getElementById(el.hash.slice(1))
      )
        errs.push('Anchor ' + el.hash)
    }
    return errs
  })
  if (errors.length) issues.push([p.url(), p.viewportSize(), errors])
}
async function responsive() {
  for (const [w, h] of sizes) {
    const p = await page(w, h)
    for (const path of routes) {
      await load(p, path)
      await check(p)
      if (!path) {
        const height = await p
          .locator('h1')
          .evaluate((el) => el.offsetHeight / parseFloat(getComputedStyle(el).lineHeight))
        assert.equal(Math.round(height), C.copy.hero.length, 'Title lines ' + w)
        assert.equal(await p.locator('h1').innerText(), C.copy.hero.join('\n'))
        assert.ok(await p.locator('.compare-cta').isVisible())
      }
    }
    console.log(w, 'px /', routes.length, 'routes')
    await p.close()
  }
}
async function home(w, h) {
  const p = await page(w, h)
  await load(p)
  const click = (s) => p.locator(s).first().click()
  const button = (n) => p.getByRole('button', { name: n, exact: true }).first().click()
  const has = async (s) => await p.locator(s).first().waitFor({ state: 'visible' })
  const read = (s) => p.locator(s).first().innerText()
  await click('.compare-cta')
  await has('.divider')
  await click('.pitch .btn')
  await has('.cover')
  const original = await p.locator('.slide img').getAttribute('src')
  for (let i = 0; i < C.slides.length; i++) {
    await button('Следующий кадр')
    await p.locator('.slide img').evaluate((im) => im.decode())
  }
  assert.equal(await p.locator('.slide img').getAttribute('src'), original)
  await button('Предыдущий кадр')
  assert.notEqual(await p.locator('.slide img').getAttribute('src'), original)
  for (const id of Object.keys(C.nav)) {
    if (w < 901) await button('Открыть меню')
    await click('.mast nav a[href$="#' + id + '"]')
    await p.waitForURL('**/#' + id)
    await p.waitForFunction(
      (hash) => Math.abs(document.getElementById(hash).getBoundingClientRect().top) < 110,
      id,
    )
    if (w < 901) assert.equal(await p.locator('.menu').getAttribute('aria-expanded'), 'false')
  }
  if (w < 901) {
    await button('Открыть меню')
    await p.keyboard.press('Escape')
    await p.locator('.mast nav').waitFor({ state: 'hidden' })
  }
  await click('footer [aria-label="Наверх"]')
  await click('.cover .text-link')
  await p.waitForURL('**/#contact')
  await click('.mast .brand')
  await click('.scroll:visible,.cover .btn')
  await click('.project')
  for (let i = 0; i < C.projects.length; i++) {
    const proj = C.projects[i]
    await p.waitForURL('**/projects/' + proj.id)
    await p.locator('.case h1').filter({ hasText: proj.name }).waitFor()
    assert.equal(await read('h1'), proj.name)
    const buttons = p.locator('.expand-photo')
    assert.equal(await buttons.count(), proj.photos.length)
    for (let k = 0; k < proj.photos.length; k++) {
      await buttons.nth(k).click()
      await has('dialog[open]')
      await p.locator('dialog img').evaluate((im) => im.decode())
      if (!k) {
        await button('Следующий кадр')
        await p.keyboard.press('ArrowLeft')
        assert.match(await read('dialog .micro'), /01 \//)
        await button('Предыдущий кадр')
        await p.keyboard.press('ArrowRight')
        await p.keyboard.press('Escape')
      } else await button('Закрыть просмотр')
      await p.locator('dialog').waitFor({ state: 'hidden' })
    }
    await click('.next a')
  }
  await click('.back')
  await has('.services')
  for (const d of await p.locator('details').all()) {
    await d.locator('summary').click()
    assert.ok(await d.locator('p').isVisible())
    await d.locator('summary').click()
  }
  if (C.features.studio) {
    const panel = p.locator('.studio')
    for (let i = 0; i < 16; i++) {
      const code = i.toString(2).padStart(4, '0')
      for (let j = 0; j < 4; j++)
        await panel.locator('fieldset').nth(j).locator('button').nth(+code[j]).click()
      const shot = panel.locator('img')
      await shot.evaluate((el) => el.decode())
      assert.ok((await shot.getAttribute('src')).endsWith(code + '.webp'))
    }
    await click('.studio .reset')
    assert.ok((await p.locator('.studio img').getAttribute('src')).endsWith('0000.webp'))
  }
  if (C.features.quiz) {
    await button('Пройти тест')
    await button('Дом')
    await button('Далее')
    await button('Назад')
    await button('Далее')
    await button(C.styles[1])
    await button('Далее')
    await p.locator('.quiz input').fill('85')
    await button('Далее')
    await button(C.timeline[0])
    await button('Далее')
    await p.locator('.quiz textarea').fill('Уютное место для чтения')
    await button('Показать результат')
    assert.match(await read('.quiz .result'), /85 м²/)
    await p.context().grantPermissions(['clipboard-write'], { origin: new URL(base).origin })
    await button('Копировать')
    await p.locator('.quiz [role=status]').filter({ hasText: 'Скопировано' }).waitFor()
    await click('.quiz a')
    await p.waitForURL('**/#contact')
    assert.equal(await p.locator('.form input[type=number]').inputValue(), '85')
    assert.match(await p.locator('.form textarea').inputValue(), /место для чтения/)
    assert.equal(await p.locator('.form select').first().inputValue(), 'Дом')
    await button('Пройти заново')
    await button('Назад')
  }
  const form = p.locator('.form')
  await form.locator('button').click()
  assert.ok(await form.evaluate((f) => !f.checkValidity()))
  await form.locator('input').first().fill('Демо')
  await form.locator('select').first().selectOption('Квартира')
  await form.locator('select').last().selectOption('Telegram')
  await form.locator('button').click()
  assert.match(await read('.form [role=status]'), /не отправлены/)
  await check(p)
  await p.close()
  console.log(w, 'px / home and projects OK')
}
async function compare(w, h) {
  const p = await page(w, h)
  await load(p, 'comparison')
  await p.locator('a[href$="#compare"]').click()
  await p.waitForFunction(
    () => Math.abs(document.getElementById('compare').getBoundingClientRect().top) < 100,
  )
  const range = p.locator('input[type=range]')
  await range.focus()
  await p.keyboard.press('ArrowRight')
  assert.equal(await range.inputValue(), '51')
  const rect = await range.boundingBox()
  await p.mouse.move(rect.x + rect.width / 2, rect.y + rect.height / 2)
  await p.mouse.down()
  await p.mouse.move(rect.x + rect.width * 0.19, rect.y + rect.height / 2, { steps: 10 })
  await p.mouse.up()
  assert.ok(+(await range.inputValue()) < 22)
  if (w < 600) {
    const cdp = await p.context().newCDPSession(p)
    for (const [type, percent] of [
      ['touchStart', 0.19],
      ['touchMove', 0.8],
      ['touchEnd', 0],
    ]) {
      await cdp.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: percent ? [{ x: rect.x + rect.width * percent, y: rect.y + rect.height / 2 }] : [],
      })
    }
    assert.ok(+(await range.inputValue()) > 74, 'Touch range ' + (await range.inputValue()))
  }
  for (const [i, n] of [100, 50, 0].entries()) {
    await p.locator('.flip button').nth(i).click()
    assert.equal(+(await range.inputValue()), n)
  }
  for (const [idx, width] of [
    [1, 390],
    [0, 1440],
  ]) {
    await p.locator('.device button').nth(idx).click()
    const dims = await p.locator('.divider img').evaluateAll(async (imgs) =>
      Promise.all(
        imgs.map(async (img) => {
          await img.decode()
          return [img.naturalWidth, img.naturalHeight]
        }),
      ),
    )
    assert.equal(dims[0][0], width)
    assert.deepEqual(...dims)
    await p.locator('.tools .reset').click()
    await p.locator('dialog img').evaluate((el) => el.decode())
    await p.locator('dialog .caption button').click()
    assert.match(await p.locator('dialog img').getAttribute('src'), /before/)
    await p.keyboard.press('Escape')
  }
  const thumbs = await p.locator('.thumb').all()
  assert.equal(thumbs.length, 10)
  for (const t of thumbs) {
    await t.click()
    await p.locator('dialog img').evaluate((el) => el.decode())
    await p.locator('dialog .arrows button').last().click()
    await p.locator('dialog .spread button').first().click()
  }
  await p.locator('.outro a').click()
  await p.locator('.cover').waitFor()
  await p.goBack()
  await p.locator('.pitch .btn').click()
  await p.locator('.cover').waitFor()
  await p.close()
  console.log(w, 'px / comparison OK')
}
try {
  const mode = process.argv[2]
  if (!mode || mode === 'layout') await responsive()
  for (const [w, h] of [
    [1440, 900],
    [390, 844],
  ]) {
    if (!mode || mode === 'compare') await compare(w, h)
    if (!mode || mode === 'home') await home(w, h)
  }
  const p = await page(1440, 900, true)
  await load(p)
  await p.locator('.cover .btn').click()
  await p.waitForTimeout(1400)
  assert.ok(await p.evaluate(() => window.scrollY > 500))
  await p.close()
} finally {
  await b.close()
  if (issues.length) {
    console.error(issues)
    process.exitCode = 1
  }
}
