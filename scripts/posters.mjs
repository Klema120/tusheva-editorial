import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'
const destination = process.argv[2] || '../presentation'

const browser = await chromium.launch()
try {
  const root = (process.env.SITE_URL || 'http://127.0.0.1:5173/').replace(/\/?$/, '/')
  const p = await browser.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1 })
  await p.goto(root + 'projects/family', { waitUntil: 'networkidle' })
  await p.waitForTimeout(1000)
  const gallery = p.locator('.case-grid figure>div')
  const details = []
  for (const k of [0, 1]) {
    const el = gallery.nth(k)
    await el.scrollIntoViewIfNeeded()
    await el.locator('img').evaluate((i) => i.decode())
    await p.waitForTimeout(1100)
    details.push('data:image/png;base64,' + (await el.screenshot()).toString('base64'))
  }
  const header = (n, label) =>
    '<header><b>' + label + '</b><i></i><b>0' + n + ' &nbsp; / &nbsp; 04</b></header>'
  const footer = (label) => '<footer><span>TUSHEVA</span><b>' + label + '</b></footer>'
  const shot = (v, f) => '<img src="' + root + 'comparison/' + v + '/' + f + '.png" alt="">'
  const panels = [
    '<div class="backdrop"></div><section class="first">' +
      header(1, 'Architectural Editorial') +
      '<h1>TUSHEVA</h1><p class="sub">Концепция сайта Юлии Тушевой</p><div class="screen">' +
      shot('after', 1440) +
      '</div><div class="bottom"><b>Портфолио дизайнера интерьеров</b><span>Воронеж &nbsp; / &nbsp; Москва</span></div></section>',
    '<section class="desk">' +
      header(2, 'Было и стало') +
      '<h2>Первый экран</h2><article><b>Текущий сайт</b>' +
      shot('before', 1440) +
      '</article><article><b>Новая концепция</b>' +
      shot('after', 1440) +
      '</article>' +
      footer('Демонстрационная концепция') +
      '</section>',
    '<section class="mobile">' +
      header(3, 'Было и стало') +
      '<h2>Мобильная версия</h2><div class="columns"><article><b>Текущий сайт</b>' +
      shot('before', 390) +
      '</article><article><b>Новая концепция</b>' +
      shot('after', 390) +
      '</article></div>' +
      footer('Демонстрационная концепция') +
      '</section>',
    '<section class="project">' +
      header(4, 'Портфолио') +
      '<h2>Страница проекта</h2><div class="screen">' +
      shot('after', 'case') +
      '</div><div class="details">' +
      details.map((url) => '<img src="' + url + '">').join('') +
      '</div>' +
      footer('Иллюстрации для макета · Unsplash') +
      '</section>',
  ]
  const css = `
  @font-face{font-family:Manrope;src:url("${root}fonts/manrope-cyrillic-wght-normal.woff2");font-weight:200 800;unicode-range:U+400-52F}
  @font-face{font-family:Manrope;src:url("${root}fonts/manrope-latin-wght-normal.woff2");font-weight:200 800;unicode-range:U+0-03FF,U+2000-2FFF}
  @font-face{font-family:CG;src:url("${root}fonts/cormorant-garamond-cyrillic-400-normal.woff2");unicode-range:U+400-52F}
  @font-face{font-family:CG;src:url("${root}fonts/cormorant-garamond-latin-400-normal.woff2");unicode-range:U+0-03FF,U+2000-2FFF}
  *{margin:0;box-sizing:border-box}
  body{color:#24231F;background:#F5F2ED;font:500 22px/1.35 Manrope}
  section{position:relative;width:1080px;height:1350px;padding:58px 66px}
  img{width:100%;display:block}
  header,footer,.bottom{display:flex;align-items:center;justify-content:space-between;gap:32px}
  header i{height:1px;flex:1;background:currentColor;opacity:.38}
  b{font:600 16px/1.3 Manrope;text-transform:uppercase;letter-spacing:3.1px}
  footer,.bottom{position:absolute;bottom:40px;left:66px;right:66px}
  footer span{font:400 33px/1 CG;letter-spacing:1.5px}
  footer b,.bottom b{font-size:14px;letter-spacing:2.5px}
  h1{font:400 193px/1 CG;letter-spacing:1px;text-align:center;margin:79px 0 18px}
  h2{font:400 90px/1 CG;letter-spacing:-3.6px;margin:42px 0 48px}
  .backdrop{position:absolute;inset:0;background:#E8E3DB}
  .backdrop:after{content:'';position:absolute;inset:53% 0 0;background:linear-gradient(#1b170d21,#18140c80),url("${root}images/0_823YYKH0Q-1280.webp") center 68%/cover}
  .first .sub{text-align:center;font-size:27px;font-weight:450;letter-spacing:.04em}
  .first .screen{margin-top:110px}
  .bottom{color:white;bottom:56px}
  .bottom span{font-size:19px}
  .desk h2{margin-block:25px 31px}
  .desk article{display:flex;align-items:center;justify-content:space-between;margin-bottom:33px}
  .desk article b{writing-mode:vertical-rl;transform:rotate(180deg);white-space:nowrap;font-size:16px;letter-spacing:4px;padding-right:24px}
  .desk article img{width:796px;outline:1px solid #24231f30}
  .mobile{background:#242622;color:#F5F2ED}
  .columns{display:flex;justify-content:space-between}
  .columns b{display:block;margin-bottom:19px;color:#E8E3DB}
  .columns article{width:429px}
  .project{background:#e5ded4}
  .project h2{margin:42px 0 55px}
  .details{margin-top:25px;display:grid;grid-template-columns:1fr 1fr;gap:25px}
  .details img{height:326px;object-fit:cover;object-position:center 45%}
 `
  fs.mkdirSync(destination, { recursive: true })
  for (const [i, panel] of panels.entries()) {
    await p.setContent(
      '<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><style>' +
        css +
        '</style></head><body>' +
        panel +
        '</body></html>',
    )
    await p.evaluate(async () => {
      await document.fonts.ready
      await Promise.all([...document.images].map((im) => im.decode()))
    })
    await p.waitForTimeout(200)
    const file = path.join(
      destination,
      '0' + (i + 1) + '-' + ['TUSHEVA', 'Desktop', 'Mobile', 'Project'][i] + '.png',
    )
    await p.screenshot({ path: file })
    console.log(file, await p.evaluate(() => [document.body.scrollWidth, innerHeight]))
  }
} finally {
  await browser.close()
}
