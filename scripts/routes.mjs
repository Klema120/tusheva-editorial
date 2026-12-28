import { mkdir, copyFile, readFile } from 'node:fs/promises'
const { projects } = JSON.parse(await readFile('src/config.json', 'utf8'))
for (const path of ['comparison', ...projects.map((p) => 'projects/' + p.id)]) {
  await mkdir('dist/' + path, { recursive: true })
  await copyFile('dist/index.html', 'dist/' + path + '/index.html')
}
await copyFile('dist/index.html', 'dist/404.html')
