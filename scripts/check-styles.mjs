#!/usr/bin/env node
// Fails when a site creates style on its own: every style is born in timui.
// Run from a site's root: `node node_modules/@timskp/timui/scripts/check-styles.mjs`
import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { join, relative } from 'node:path'

const root = process.argv[2] ?? process.cwd()

// Exceptions: only values that exist at run time. One entry per file and rule, with the reason.
const EXCEPTIONS = [
  // { file: 'src/...', rule: 'inline-style', match: '--i', why: '...' },
]

const RULES = [
  ['style-block', /<style[\s>]/],
  ['inline-style', /\sstyle\s*=\s*["'{`]|\sstyle:[a-z-]+=|\.style\.(?!display\b)[a-zA-Z]+\s*=|setAttribute\(\s*['"]style['"]/],
  ['arbitrary-value', /(?<=["'\s`:])!?-?[a-z][a-z0-9-]*-\[[^\]\s]+\](?:\/\d+)?(?=["'\s`])|(?<=["'\s`])\[[a-z-]+:[^\]\s]+\](?=["'\s`])/],
  ['loose-color', /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b(?=\s*["';)\s,])|\b(?:rgba?|hsla?|oklch)\(/],
  ['own-control', /<(?:button|input|select|textarea|dialog|table)[\s>]/],
]

const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]))
const blank = (s) => s.replace(/[^\n]/g, ' ')
const src = join(root, 'src')
if (!existsSync(src)) process.exit(0)
const found = []
for (const file of walk(src)) {
  const name = relative(root, file)
  if (name.startsWith('src/content/') || name.startsWith('src/i18n/')) continue
  if (/\.(css|scss|sass|less)$/.test(file)) {
    // The one stylesheet a site has: imports and sources, nothing else.
    const rest = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, blank).replace(/@(?:import|source)\s[^;]*;/g, blank)
    rest.split('\n').forEach((line, i) => line.trim() && found.push([name, i + 1, 'own-css', line.trim()]))
    continue
  }
  if (!/\.(astro|[jt]sx?|mjs|svelte|vue)$/.test(file)) continue
  const code = readFileSync(file, 'utf8')
    .replace(/\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->/g, blank)
    .replace(/(^|\s)\/\/.*$/gm, (m, a) => a + blank(m.slice(a.length)))
  code.split('\n').forEach((line, i) => {
    for (const [rule, re] of RULES) {
      const hit = line.match(re)
      if (!hit) continue
      if (EXCEPTIONS.some((x) => x.file === name && x.rule === rule && line.includes(x.match))) continue
      found.push([name, i + 1, rule, line.trim().slice(0, 140)])
    }
  })
}
for (const [file, line, rule, text] of found) console.log(`${file}:${line}  ${rule}  ${text}`)
console.log(`check-styles: ${found.length} violation(s)`)
process.exit(found.length ? 1 : 0)
