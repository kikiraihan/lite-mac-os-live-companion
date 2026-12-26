// Dua bahasa di sisi pengguna: Indonesia (bahasa asal) dan Inggris.
// Teks Indonesia di kode sekaligus jadi kuncinya: t('Simpan profil') → locales/en.js.
// Ruang admin selalu berbahasa Indonesia.
import { computed, ref, watchEffect } from 'vue'
import { en, serverErrors } from './locales/en.js'

const chosen = ref(document.documentElement.lang === 'en' ? 'en' : 'id') // ditentukan public/boot.js
export const inAdmin = ref(location.pathname.startsWith('/admin'))       // diperbarui router.js
export const lang = computed(() => (inAdmin.value ? 'id' : chosen.value))
export const dateLocale = () => (lang.value === 'en' ? 'en-GB' : 'id-ID')

export function setLang(l) {
  chosen.value = l
  try { localStorage.setItem('temu.lang', l) } catch { /* berlaku sampai halaman ditutup */ }
}
watchEffect(() => { document.documentElement.lang = lang.value })

function lookup(text) {
  if (lang.value === 'id' || !text) return text
  if (Object.hasOwn(en, text)) return en[text]
  if (import.meta.env.DEV) console.warn('[i18n] belum diterjemahkan:', text)
  return text
}

/** t('Lepas {name}?', { name }) → teks dalam bahasa yang dipilih. */
export function t(text, params) {
  const s = lookup(text)
  return params ? s.replace(/\{(\w+)\}/g, (m, k) => (k in params ? String(params[k]) : m)) : s
}

// Pesan galat dari server selalu berbahasa Indonesia; yang berisi angka / nama dicocokkan dengan polanya.
const patterns = Object.entries(serverErrors).filter(([k]) => k.includes('{')).map(([k, v]) => {
  const names = []
  const re = k.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{(\w+)\}/g, (_, n) => { names.push(n); return '(.+?)' })
  return { re: new RegExp('^' + re + '$'), names, out: v }
})
export function tServer(message) {
  if (lang.value === 'id') return message
  if (Object.hasOwn(serverErrors, message)) return serverErrors[message]
  for (const p of patterns) {
    const m = p.re.exec(message)
    if (m) return p.out.replace(/\{(\w+)\}/g, (_, n) => { const v = m[p.names.indexOf(n) + 1]; return serverErrors[v] ?? v })
  }
  return message
}

/** Kalimat yang berisi elemen: <I18nT text="{name} ingin berteman."><template #name><b>…</b></template></I18nT> */
export const I18nT = (props, { slots }) =>
  t(props.text).split(/(\{\w+\})/).map((part) => (/^\{\w+\}$/.test(part) ? slots[part.slice(1, -1)]?.() : part))
I18nT.props = ['text']
