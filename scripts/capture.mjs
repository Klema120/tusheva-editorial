import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'

const base = (process.env.SITE_URL || 'http://127.0.0.1:5173/').replace(/\/?$/, '/')
const dir = 'public/comparison/after'
await mkdir(dir, { recursive: true })
const browser = await chromium.launch()
try {
  for (const [width, height] of [
    [1440, 900],
    [1920, 1080],
    [390, 844],
  ]) {
    const p = await browser.newPage({
      viewport: { width, height },
      locale: 'ru-RU',
      deviceScaleFactor: 1,
      isMobile: width === 390,
      hasTouch: width === 390,
    })
    const errors = []
    p.on('pageerror', (e) => errors.push(String(e)))
    p.on('console', (m) => {
      if (['warning', 'error'].includes(m.type())) errors.push(m.text())
    })
    async function snap(name, clip) {
      await p.evaluate(() => document.fonts.ready)
      await p.waitForTimeout(1060)
      await p.evaluate(async () =>
        Promise.all(
          Array.from(document.images)
            .filter(
              (el) => el.getBoundingClientRect().top < innerHeight && el.getBoundingClientRect().bottom > 0,
            )
            .map((el) => el.decode()),
        ),
      )
      await p.screenshot({ path: path.join(dir, name + '.png'), clip })
      console.log(
        name,
        await p.evaluate(() => [innerWidth, innerHeight, document.body.scrollWidth, scrollY]),
      )
    }
    await p.goto(base, { waitUntil: 'networkidle' })
    await snap(String(width))
    if (width === 1440) {
      await snap('nav', { x: 0, y: 0, width: 1440, height: 148 })
      for (const section of ['projects', 'contact']) {
        await p.locator('.mast nav a[href$="#' + section + '"]').click()
        await p.waitForTimeout(920)
        if (section === 'projects')
          await p
            .locator('.gallery-grid')
            .evaluate((el) => window.scrollBy(0, el.getBoundingClientRect().top - 105))
        await snap(section)
      }
      await p.goto(base + 'projects/family', { waitUntil: 'networkidle' })
      await snap('case')
    }
    if (errors.length) throw Error(errors.join('\n'))
    await p.close()
  }
} finally {
  await browser.close()
}
