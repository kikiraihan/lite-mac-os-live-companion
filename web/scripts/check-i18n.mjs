// Setiap teks t('…') / $t('…') / <I18nT text="…"> harus punya terjemahan di src/locales/en.js, dengan {isian} yang sama.
// Dijalankan `npm run build`. Kunci yang datang dari variabel (label pose dsb.) tidak terbaca di sini;
// yang terlewat muncul sebagai peringatan [i18n] di konsol saat `npm run dev`.
import { readdirSync, readFileSync } from 'node:fs'
import { en, serverErrors } from '../src/locales/en.js'

const src = new URL('../src/', import.meta.url)
const bad = []
for (const f of readdirSync(src, { recursive: true })) {
  if (!/\.(vue|js)$/.test(f) || f === 'i18n.js') continue
  const code = readFileSync(new URL(f, src), 'utf8')
  for (const m of code.matchAll(/(?<![\w.])\$?t\('([^']+)'|<I18nT\s+text="([^"]+)"/g)) {
    const key = m[1] ?? m[2]
    if (!Object.hasOwn(en, key)) bad.push(`${f}: belum diterjemahkan: ${key}`)
  }
}
const holes = (s) => [...new Set(s.match(/\{\w+\}/g))].sort().join()
for (const [k, v] of [...Object.entries(en), ...Object.entries(serverErrors)]) {
  if (holes(k) !== holes(v)) bad.push(`en.js: isian {…} tidak sama: ${k}`)
}
if (bad.length) { console.error(bad.join('\n')); process.exit(1) }
