// Check that every internal link of the built site (dist/) resolves to a file.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const DIST = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist')
const base = (process.env.BASE || '/').replace(/\/?$/, '/')
const files = []
const walk = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); e.isDirectory() ? walk(p) : p.endsWith('.html') && files.push(p) } }
walk(DIST)

let broken = 0
for (const file of files) {
  const html = fs.readFileSync(file, 'utf8')
  const pageUrl = '/' + path.relative(DIST, path.dirname(file)).split(path.sep).join('/') + '/'
  for (const m of html.matchAll(/href="([^"]+)"/g)) {
    let href = m[1].split('#')[0]
    if (!href || /^(https?:|mailto:|data:|\/\/)/.test(href)) continue
    let target = href.startsWith('/') ? href.slice(base.length - 1) : path.posix.join(pageUrl, href)
    target = path.posix.normalize(target)
    const candidates = [target, path.posix.join(target, 'index.html')]
    if (!candidates.some(c => fs.existsSync(path.join(DIST, c)) && fs.statSync(path.join(DIST, c)).isFile())) {
      console.log(`${path.relative(DIST, file)}: broken -> ${m[1]}`)
      broken++
    }
  }
}
console.log(broken ? `${broken} broken links in ${files.length} pages` : `site links ok (${files.length} pages)`)
process.exit(broken ? 1 : 0)
