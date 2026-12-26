// Bahasa: pilihan tersimpan → bahasa browser / zona waktu Indonesia → Inggris. Dibaca src/i18n.js lewat <html lang>.
(function () {
  var lang = null
  try { lang = localStorage.getItem('temu.lang') } catch (e) { /* penyimpanan diblokir */ }
  if (lang !== 'id' && lang !== 'en') {
    var list = navigator.languages || [navigator.language || '']
    var zone = ''
    try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || '' } catch (e) { /* browser lama */ }
    var indo = list.some(function (l) { return /^id\b/i.test(l) }) || /^Asia\/(Jakarta|Pontianak|Makassar|Jayapura)$/.test(zone)
    lang = indo ? 'id' : 'en'
  }
  document.documentElement.lang = lang
})()
// Isi statis di index.html hanya untuk halaman depan; di rute lain disembunyikan supaya tidak berkedip.
// Isinya berbahasa Indonesia, jadi disembunyikan juga untuk pembaca bahasa Inggris.
if (location.pathname !== '/' || document.documentElement.lang !== 'id') document.documentElement.classList.add('bukan-depan')
