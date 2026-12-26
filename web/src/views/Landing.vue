<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import LangSwitch from '../components/LangSwitch.vue'
import Playground from '../components/Playground.vue'
import PetSprite from '../components/PetSprite.vue'
import { api } from '../api.js'
import { dateLocale, lang } from '../i18n.js'
import { session } from '../store.js'

const heroPets = [
  { id: 'oren', name: 'Mochi', sheet_url: '/api/templates/oren.png' },
  { id: 'kelinci', name: 'Bubu', sheet_url: '/api/templates/kelinci.png' },
  { id: 'hitam', name: 'Kopi', sheet_url: '/api/templates/hitam.png' },
]
// halaman dukungan (traktir) pembuat Temu; bisa diganti admin lewat /api/config
const support = ref('https://sociabuzz.com/inikikikatili/support')
const supporters = ref('https://sociabuzz.com/inikikikatili/tribe') // daftar pendukung; kosong = disembunyikan
const download = ref('https://github.com/kikiraihan/lite-mac-os-live-companion/releases/latest')
const clock = ref('')
let timer = 0
watch(lang, () => tick())
const tick = () => {
  clock.value = new Date().toLocaleString(dateLocale(), { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
}
onMounted(async () => {
  tick()
  timer = setInterval(tick, 20000)
  try {
    const c = await api.get('/config')
    download.value = c.mac_download_url
    if (c.support_url) support.value = c.support_url
    supporters.value = c.supporters_url ?? supporters.value
  } catch { /* pakai tautan bawaan */ }
})
onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <div class="landing">
    <header class="bar">
      <span class="brand pixel">Temu</span>
      <span class="grow"></span>
      <template v-if="session.user">
        <RouterLink to="/pet">{{ $t('Buka pet-ku') }}</RouterLink>
      </template>
      <template v-else>
        <RouterLink to="/masuk">{{ $t('Masuk') }}</RouterLink>
        <RouterLink to="/daftar">{{ $t('Daftar') }}</RouterLink>
      </template>
      <LangSwitch />
    </header>

    <section class="hero">
      <div class="pitch">
        <h1>A little way to be together.</h1>
        <p class="lead">
          {{ $t('Temu menghadirkan versi pixel kecil dirimu di layar Mac orang terdekatmu. Dia jalan-jalan di tepi layar, ketiduran, joget sendiri, dan menyampaikan pesanmu. Jauh, tapi rasanya tetap di sebelah.') }}
        </p>
        <div class="row">
          <RouterLink class="btn primary" :to="session.user ? '/studio/foto' : '/daftar'">{{ $t('Buat versi pixel-ku') }}</RouterLink>
          <a class="btn" :href="download" target="_blank" rel="noopener">{{ $t('Unduh untuk Mac') }}</a>
        </div>
        <p class="small muted">{{ $t('Gratis. macOS 13 ke atas, Apple Silicon dan Intel.') }}</p>
      </div>

      <figure class="px screen">
        <div class="menubar">
          <span class="apple pixel">Temu</span><span>{{ $t('Berkas') }}</span><span>{{ $t('Tampilan') }}</span>
          <span class="grow"></span>
          <PetSprite src="/api/templates/oren.png" anim="walk" :scale="0.75" />
          <span>{{ clock }}</span>
        </div>
        <div class="desk">
          <div class="px win">
            <div class="winbar"><i></i><i></i><i></i><b>{{ $t('laporan-final-banget.txt') }}</b></div>
            <p>{{ $t('Bab 3 belum selesai, tapi tidak apa-apa.') }}<br />{{ $t('Dia ada di bawah, nemenin.') }}</p>
          </div>
          <Playground :pets="heroPets" :height="132" :ground="14" :scale="3" />
          <div class="dock" aria-hidden="true"></div>
        </div>
        <figcaption class="small">{{ $t('Coba elus mereka, atau angkat lalu lepaskan.') }}</figcaption>
      </figure>
    </section>

    <section class="band">
      <h2>{{ $t('Lihat Temu bergerak') }}</h2>
      <p class="measure muted">{{ $t('32 detik: dari pet yang ketiduran di layar Mac sampai sapaan yang diantar teman.') }}</p>
      <video class="px film" controls playsinline preload="none" poster="/videos/temu-teaser.jpg" src="/videos/temu-teaser.mp4">
        <a href="/videos/temu-teaser.mp4">{{ $t('Unduh video teaser') }}</a>
      </video>
    </section>

    <section class="band duo">
      <div>
        <h2>{{ $t('Hadir di desktop dia') }}</h2>
        <p class="measure">
          {{ $t('Buat versi pixel dirimu dari foto, lalu kirim tautan ke pasangan atau sahabatmu. Begitu dia mengizinkan, kamu ikut jalan-jalan di layar Mac-nya, di samping pet miliknya sendiri. Kirim sapaan atau peluk, dan versi kecilmu yang menyampaikannya di sana.') }}
        </p>
      </div>
      <div class="px chat" aria-hidden="true">
        <div class="say">{{ $t('Raka: semangat presentasinya ♥') }}</div>
        <div class="row pair">
          <PetSprite src="/api/templates/hitam.png" anim="wave" :scale="3" />
          <PetSprite src="/api/templates/oren.png" anim="happy" :scale="3" flip />
        </div>
      </div>
    </section>

    <section class="band">
      <h2>{{ $t('Tiga cara membuat dirimu yang kecil') }}</h2>
      <div class="ways">
        <article>
          <PetSprite src="/api/templates/beruang.png" anim="happy" :scale="3" />
          <h3>{{ $t('Pilih, lalu beri nama') }}</h3>
          <p>{{ $t('Kucing, kelinci, beruang, rubah. Sudah bisa jalan, tidur, dan joget sejak detik pertama.') }}</p>
        </article>
        <article>
          <PetSprite src="/api/templates/rubah.png" anim="tour" :scale="3" />
          <h3>{{ $t('Gambar sendiri') }}</h3>
          <p>{{ $t('Editor piksel 32×32 untuk tiap pose. Ubah warna, tambah topi, atau mulai dari kanvas kosong.') }}</p>
        </article>
        <article>
          <PetSprite src="/api/templates/kelinci.png" anim="wave" :scale="3" />
          <h3>{{ $t('Dari fotomu') }}</h3>
          <p>{{ $t('Unggah foto, dan AI menggambar dirimu versi pixel dalam 16 pose. Bisa juga lewat ChatGPT-mu sendiri.') }}</p>
        </article>
      </div>
    </section>

    <section class="band">
      <h2>{{ $t('Hanya kehadiran, bukan pengawasan') }}</h2>
      <ul class="plain measure">
        <li>{{ $t('Tidak membaca layar, ketikan, atau berkas di Mac-mu.') }}</li>
        <li>{{ $t('Tidak butuh izin Aksesibilitas atau Perekaman Layar.') }}</li>
        <li>{{ $t('Aplikasi Mac hanya mengambil gambar pet dan sapaan dari orang yang kamu izinkan.') }}</li>
        <li>{{ $t('Foto yang kamu unggah dihapus begitu pet-nya selesai digambar.') }}</li>
        <li>{{ $t('Kode sumbernya terbuka di GitHub.') }}</li>
      </ul>
    </section>

    <section class="band">
      <div class="px support">
        <PetSprite src="/api/templates/oren.png" anim="eat" :scale="3" />
        <div class="grow">
          <h2>{{ $t('Traktir Mochi makan') }}</h2>
          <p class="measure">
            {{ $t('Temu gratis, tanpa iklan, dan kode sumbernya terbuka. Kalau dia bikin harimu lebih hangat, kamu bisa ikut menjaga servernya tetap menyala.') }}
          </p>
        </div>
        <div class="cta">
          <a class="btn sun" :href="support" target="_blank" rel="noopener">{{ $t('Dukung lewat Sociabuzz') }}</a>
          <a v-if="supporters" class="small muted" :href="supporters" target="_blank" rel="noopener">{{ $t('Lihat para pendukung →') }}</a>
        </div>
      </div>
    </section>

    <footer class="foot small muted">
      <span>Temu · A little way to be together.</span>
      <span class="links">
        <a :href="support" target="_blank" rel="noopener">{{ $t('Dukung Temu ♥') }}</a>
        <a href="https://github.com/kikiraihan/lite-mac-os-live-companion" target="_blank" rel="noopener">{{ $t('Kode sumber') }}</a>
      </span>
      <!-- Badge direktori UsefulShelf (backlink untuk indeks mereka) -->
      <a class="badge" href="https://usefulshelf.co/apps/temu?utm_source=temu.katili.dev&amp;utm_medium=referral&amp;utm_campaign=badge&amp;utm_content=lime" target="_blank" rel="nofollow noopener"><img src="https://usefulshelf.co/badge/temu.svg?theme=lime" alt="Featured on UsefulShelf" width="248" height="66"></a>
    </footer>
  </div>
</template>

<style scoped>
.landing { min-height: 100vh; }
.bar { display: flex; align-items: center; gap: 20px; min-height: 40px; padding: 0 20px; background: var(--tinta); color: #fff; }
.bar a, .bar .lang { color: #d9d4ee; text-decoration: none; }
.bar a:hover, .bar .lang:hover { color: #fff; }
.brand { font-size: 20px; color: var(--jeruk); }

.hero { max-width: 1120px; margin: 0 auto; padding: 56px 20px 40px; display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 6fr); gap: 48px; align-items: center; }
.pitch h1 { font-size: 56px; line-height: 1.05; }
.lead { margin: 20px 0 24px; font-size: 18px; max-width: 46ch; }
.pitch .small { margin-top: 14px; }

.screen { margin: 3px; padding: 0; }
.menubar { display: flex; align-items: center; gap: 14px; height: 28px; padding: 0 12px; background: var(--tinta); color: #e9e5f7; font-size: 13px; white-space: nowrap; overflow: hidden; }
.menubar .apple { color: var(--jeruk); font-size: 15px; }
.desk { position: relative; height: 300px; background: var(--langit-tua); overflow: hidden; }
.win { position: absolute; top: 28px; left: 28px; width: min(300px, 70%); font-size: 14px; }
.winbar { display: flex; align-items: center; gap: 5px; padding: 6px 8px; background: var(--langit); border-bottom: 3px solid var(--tinta); }
.winbar i { width: 8px; height: 8px; background: var(--tinta); }
.winbar b { margin-left: 6px; font-weight: 500; font-size: 13px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.win p { padding: 12px; }
.desk :deep(.playground) { position: absolute; left: 0; right: 0; bottom: 0; }
.dock { position: absolute; left: 0; right: 0; bottom: 0; height: 14px; background: #b4bff3; border-top: 3px solid var(--tinta); }
figcaption { padding: 10px 12px; border-top: 3px solid var(--tinta); }

.band { max-width: 1120px; margin: 0 auto; padding: 40px 20px; }
.band h2 { margin-bottom: 20px; }
.band > .muted { margin-top: -10px; }
.film { width: calc(100% - 2 * var(--px)); height: auto; aspect-ratio: 16 / 9; margin-top: 20px; background: var(--langit); }
.ways { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 32px; }
.ways h3 { margin: 10px 0 6px; }
.duo { display: grid; grid-template-columns: minmax(0, 6fr) minmax(0, 4fr); gap: 48px; align-items: center; }
.chat { padding: 20px; background: var(--kertas); }
.say { display: inline-block; padding: 6px 12px; background: var(--lemon); font-weight: 500; }
.pair { margin-top: 12px; gap: 4px; }
.plain { margin: 0; padding-left: 20px; }
.plain li { margin: 6px 0; }
.plain li::marker { content: '▪  '; color: var(--stroberi); }
.foot { max-width: 1120px; margin: 24px auto 0; padding: 20px; display: flex; align-items: center; justify-content: space-between; border-top: 3px solid var(--langit-tua); }
.foot .links { display: flex; gap: 18px; flex-wrap: wrap; }
.foot .badge { display: block; line-height: 0; }
.foot .badge img { width: 186px; height: auto; }
.support { display: flex; align-items: center; gap: 24px; padding: 24px 28px; }
.support h2 { margin-bottom: 6px; }
.support .btn { white-space: nowrap; }
.support .cta { display: flex; flex-direction: column; align-items: center; gap: 6px; flex: none; }

@media (max-width: 860px) {
  .hero, .duo { grid-template-columns: 1fr; gap: 28px; padding-top: 32px; }
  .pitch h1 { font-size: 38px; }
  .ways { grid-template-columns: 1fr; gap: 24px; }
  .desk { height: 260px; }
  .support { flex-direction: column; align-items: flex-start; gap: 16px; padding: 20px; }
  .support .cta { align-items: flex-start; }
  .foot { flex-wrap: wrap; gap: 8px 16px; }
}
</style>
