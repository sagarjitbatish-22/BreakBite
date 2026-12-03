// Bundles the app into one self-contained file: dist/index.html
import { build } from 'esbuild'
import { compile } from 'tailwindcss'
import { readFileSync, writeFileSync, readdirSync, mkdirSync, statSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'

const require = createRequire(import.meta.url)
const twDir = dirname(require.resolve('tailwindcss/package.json'))

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    return statSync(path).isDirectory() ? walk(path) : [path]
  })

// Every token in the source is offered to Tailwind; it ignores anything that is not a utility.
const candidates = new Set(
  walk('src')
    .filter((f) => /\.jsx?$/.test(f))
    .flatMap((f) => readFileSync(f, 'utf8').split(/[\s"'`{}<>;=]+/)),
)

const compiler = await compile(readFileSync('src/styles.css', 'utf8'), {
  loadStylesheet: async (id) => {
    const file = id === 'tailwindcss' ? 'index.css' : id.replace('tailwindcss/', '')
    const path = join(twDir, file)
    return { path, base: twDir, content: readFileSync(path, 'utf8') }
  },
})

const font = readFileSync('assets/DMSans.ttf').toString('base64')
const css =
  `@font-face{font-family:'DM Sans';src:url(data:font/ttf;base64,${font}) format('truetype');font-weight:100 1000;font-display:swap}\n` +
  compiler.build([...candidates])

const result = await build({
  entryPoints: ['src/main.jsx'],
  bundle: true,
  minify: true,
  write: false,
  format: 'iife',
  jsx: 'automatic',
  define: { 'process.env.NODE_ENV': '"production"' },
})
const js = result.outputFiles[0].text.replace(/<\/script/gi, '<\\/script')

mkdirSync('dist', { recursive: true })
writeFileSync(
  'dist/index.html',
  `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>BreakBite</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='9' fill='%23FF6B35'/%3E%3Ccircle cx='16' cy='16' r='8' fill='none' stroke='%23172033' stroke-width='3'/%3E%3Cpath d='M16 12v4l3 2' stroke='%23172033' stroke-width='2.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E">
<style>${css}</style>
</head>
<body>
<div id="root"></div>
<script>${js}</script>
</body>
</html>
`,
)
// Same app without the document wrapper, for hosts that supply their own.
writeFileSync('dist/page.html', `<title>BreakBite</title>\n<style>${css}</style>\n<div id="root"></div>\n<script>${js}</script>\n`)
console.log('Built dist/index.html', (statSync('dist/index.html').size / 1024).toFixed(0), 'KB')
