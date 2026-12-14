// Generate the Starlight content (src/content/docs) from the repository
// documentation, which stays the single source:
//   README.md / README.fr.md           -> index (en: /, fr: /fr/)
//   docs/<lang>/<page>.md              -> guide/<page>
//   ai-manual/<lang>/README.md         -> ai-manual
//   ai-manual/<lang>/<page>.md         -> ai-manual/<page>
// The H1 becomes the frontmatter title, the GitHub language-switch line is
// dropped (Starlight has its own language picker), links between pages are
// rewritten to site URLs, and links to the rest of the repository point to
// GitHub. The README illustration is copied locally for Astro's image pipeline.
// The output directory is generated and not committed.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const REPO = path.resolve(here, '..', '..')
const OUT = path.resolve(here, '..', 'src', 'content', 'docs')
const GITHUB = 'https://github.com/PPBarzin/knowhere-public/blob/main/'
const ASSETS_SOURCE = 'docs/assets'
const ASSETS_COPY = '_assets'

const LANGS = { en: '', fr: 'fr/' } // en is the root locale

// Source file (repo-relative) -> page slug (without language prefix).
function pagesFor (lang) {
  const pages = new Map()
  pages.set(lang === 'en' ? 'README.md' : 'README.fr.md', '')
  for (const f of fs.readdirSync(path.join(REPO, 'docs', lang)).filter(f => f.endsWith('.md'))) {
    pages.set(`docs/${lang}/${f}`, `guide/${f.replace(/\.md$/, '')}`)
  }
  for (const f of fs.readdirSync(path.join(REPO, 'ai-manual', lang)).filter(f => f.endsWith('.md'))) {
    pages.set(`ai-manual/${lang}/${f}`, f === 'README.md' ? 'ai-manual' : `ai-manual/${f.replace(/\.md$/, '')}`)
  }
  return pages
}

function rewriteLinks (body, sourceRel, slug, lang, pages) {
  const fromDir = '/' + LANGS[lang] + slug
  return body.replace(/\]\(([^)\s]+)\)/g, (all, target) => {
    if (/^(https?:|mailto:|#)/.test(target)) return all
    const [file, hash] = target.split('#')
    const resolved = path.posix.normalize(path.posix.join(path.posix.dirname(sourceRel), file))
    const frag = hash ? '#' + hash : ''
    if (resolved.startsWith(ASSETS_SOURCE + '/')) {
      const asset = ASSETS_COPY + resolved.slice(ASSETS_SOURCE.length)
      const imageDir = !slug || slug === 'ai-manual' ? fromDir : path.posix.dirname(fromDir)
      const localImage = path.posix.relative(imageDir, '/' + asset)
      return `](${localImage.startsWith('.') ? '' : './'}${localImage})`
    }
    if (pages.has(resolved)) {
      const to = '/' + LANGS[lang] + pages.get(resolved)
      let rel = path.posix.relative(fromDir, to) || '.'
      return `](${rel}/${frag})`
    }
    // Rest of the repository (specs, examples, other language, extension): GitHub.
    const isDir = fs.existsSync(path.join(REPO, resolved)) && fs.statSync(path.join(REPO, resolved)).isDirectory()
    const url = GITHUB.replace('/blob/', isDir ? '/tree/' : '/blob/') + resolved
    return `](${url}${frag})`
  })
}

function convert (sourceRel, slug, lang, pages) {
  const raw = fs.readFileSync(path.join(REPO, sourceRel), 'utf8')
  const lines = raw.split('\n')
  const h1 = lines.findIndex(l => l.startsWith('# '))
  const title = h1 >= 0 ? lines[h1].slice(2).trim() : 'Knowhere'
  const rest = lines.slice(h1 + 1)
    .filter(l => !/^(\*\*English\*\*|\[English\]\()[^\n]*(\[Français\]\(|\*\*Français\*\*)/.test(l.trim()))
    .join('\n')
  const body = rewriteLinks(rest, sourceRel, slug, lang, pages)
  const fm = `---\ntitle: ${JSON.stringify(title)}\n---\n`
  return fm + body.replace(/^\n+/, '\n')
}

fs.rmSync(OUT, { recursive: true, force: true })
fs.cpSync(path.join(REPO, ASSETS_SOURCE), path.join(OUT, ASSETS_COPY), { recursive: true })
let count = 0
for (const lang of Object.keys(LANGS)) {
  const pages = pagesFor(lang)
  for (const [sourceRel, slug] of pages) {
    if (!fs.existsSync(path.join(REPO, sourceRel))) {
      console.warn(`[sync] missing ${sourceRel}`)
      continue
    }
    const target = path.join(OUT, LANGS[lang], slug === '' ? 'index.md' : (slug.endsWith('ai-manual') ? 'ai-manual/index.md' : slug + '.md'))
    fs.mkdirSync(path.dirname(target), { recursive: true })
    fs.writeFileSync(target, convert(sourceRel, slug, lang, pages))
    count++
  }
}
console.log(`[sync] generated ${count} pages in ${path.relative(process.cwd(), OUT)}`)
