// Single-file private preview. The regular Pages build still uses BrowserRouter.
import { build } from 'vite'
import { readFile, readdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

const files = {}
for (const dir of ['studio', 'images', 'comparison/before', 'comparison/after', 'fonts']) {
  for (const name of await readdir('public/' + dir)) {
    if (!/\.(webp|png|woff2)$/.test(name)) continue
    const key = dir + '/' + name
    files[key] = (await readFile('public/' + key)).toString('base64')
  }
}
const { output } = await build({
  configFile: false,
  logLevel: 'error',
  plugins: [
    {
      name: 'offline',
      transform(src, id) {
        if (id.endsWith('/src/main.tsx')) return src.replaceAll('BrowserRouter', 'HashRouter')
        if (id.endsWith('/src/common.tsx'))
          return src.replace('import.meta.env.BASE_URL + path', 'window.tushevaFiles[path]')
      },
    },
  ],
  build: {
    write: false,
    cssCodeSplit: false,
    rollupOptions: {
      input: 'src/main.tsx',
      output: { format: 'iife', inlineDynamicImports: true, name: 'Tusheva' },
    },
  },
  esbuild: { jsx: 'automatic' },
})
const script = output.find((x) => x.type === 'chunk').code
const styles = output
  .find((x) => x.fileName.endsWith('.css'))
  .source.toString()
  .replace(/url\(\/?(fonts\/[^)]+)\)/g, (_, name) => 'url(data:font/woff2;base64,' + files[name] + ')')
for (const key of Object.keys(files)) if (key.startsWith('fonts/')) delete files[key]
const notices = await Promise.all(
  ['Manrope', 'Cormorant'].map((f) => readFile('public/fonts/' + f + '-LICENSE.txt', 'utf8')),
)
const html = `<!doctype html><html lang="ru"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>TUSHEVA</title><style>${styles}</style></head>
<body><script type="text/plain" id="font-licenses">${notices.join('\n')}</script><div id="root"></div><script>
if(!location.hash) location.hash='/'
window.tushevaFiles={}
for(const [key,text] of Object.entries(${JSON.stringify(files)})){
  const data=Uint8Array.from(atob(text),c=>c.charCodeAt(0))
  window.tushevaFiles[key]=URL.createObjectURL(new Blob([data],{type:key.endsWith('.png')?'image/png':'image/webp'}))
}
</script><script>${script.replaceAll('</script', '<\\/script')}</script></body></html>`
const target = path.resolve(process.argv[2] || 'TUSHEVA.html')
await writeFile(target, html)
console.log(target, Math.round(html.length / 1024 / 1024) + ' MB')
