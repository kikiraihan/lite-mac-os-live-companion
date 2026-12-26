<script setup>
import { onMounted, onUnmounted, reactive, ref } from 'vue'
import Modal from '../components/Modal.vue'
import PetSprite from '../components/PetSprite.vue'
import { api } from '../api.js'
import { t } from '../i18n.js'
import { fail, refreshFloor, toast } from '../store.js'

const data = reactive({ friends: [], incoming: [], outgoing: [] })
const loading = ref(true)
const invite = ref(null), copied = ref(false)
const handle = ref(''), adding = ref(false)
const nudging = ref(null), nudgeText = ref('')
const QUICK = ['Peluk dari jauh ♥', 'Kangen', 'Semangat ya!', 'Sudah makan?', 'Istirahat dulu, yuk']
const removing = ref(null)

async function load() {
  try { Object.assign(data, await api.get('/friends')) } catch (e) { fail(e) }
  loading.value = false
}
// status online teman berubah sendiri → segarkan berkala selama halaman terbuka (dan tab terlihat)
let timer
onMounted(() => {
  load()
  timer = setInterval(() => { if (!document.hidden) load() }, 30000)
})
onUnmounted(() => clearInterval(timer))

async function makeInvite() {
  try {
    invite.value = await api.post('/friends/invites')
    copyInvite()
  } catch (e) { fail(e) }
}
async function copyInvite() {
  try {
    await navigator.clipboard.writeText(invite.value.url)
    copied.value = true
    setTimeout(() => { copied.value = false }, 2000)
  } catch { /* tautannya tetap terlihat untuk disalin manual */ }
}
async function add() {
  adding.value = true
  try {
    const r = await api.post('/friends/requests', { handle: handle.value })
    toast(r.friends ? t('Kalian sekarang berteman') : t('Permintaan pertemanan terkirim'))
    handle.value = ''
    load()
  } catch (e) { fail(e) }
  adding.value = false
}
async function accept(r) {
  try { await api.post(`/friends/requests/${r.id}/accept`); toast(t('Kamu dan {name} sekarang berteman', { name: r.user.name })); load() } catch (e) { fail(e) }
}
async function dropRequest(r) {
  try { await api.del('/friends/requests/' + r.id); load() } catch (e) { fail(e) }
}
async function ask(f, p) {
  try {
    await api.post(`/pets/${p.id}/request`)
    p.share_status = 'requested'
    toast(t('Permintaan dikirim ke {name}', { name: f.name }))
  } catch (e) { fail(e) }
}
async function cancel(p) {
  try {
    await api.del('/pet-requests/' + p.share_id)
    await load(); refreshFloor()
  } catch (e) { fail(e) }
}
async function sendNudge() {
  try {
    await api.post(`/friends/${nudging.value.id}/nudge`, { text: nudgeText.value })
    toast(t('Sapaan dikirim. Pet di Mac {name} yang akan menyampaikan.', { name: nudging.value.name }))
    nudging.value = null; nudgeText.value = ''
  } catch (e) { fail(e) }
}
async function unfriend() {
  try {
    await api.del('/friends/' + removing.value.id)
    removing.value = null
    await load(); refreshFloor()
  } catch (e) { fail(e) }
}
</script>

<template>
  <div class="stack" style="--gap: 36px">
    <div>
      <h1>{{ $t('Teman') }}</h1>
      <p class="muted">{{ $t('Teman bisa saling melihat pet, meminta pet untuk tampil di Mac masing-masing, dan saling menyapa.') }}</p>
    </div>

    <section class="px card ways">
      <div>
        <h3>{{ $t('Undang lewat tautan') }}</h3>
        <p class="small muted">{{ $t('Siapa pun yang membukanya dan mendaftar langsung jadi temanmu. Berlaku 14 hari.') }}</p>
        <div class="row" style="margin-top: 10px">
          <input v-if="invite" class="input mono grow" readonly :value="invite.url" :aria-label="$t('Tautan undangan')" @focus="$event.target.select()" />
          <button class="btn sun" @click="invite ? copyInvite() : makeInvite()">{{ copied ? $t('Tersalin') : invite ? $t('Salin') : $t('Buat tautan undangan') }}</button>
        </div>
      </div>
      <form @submit.prevent="add">
        <h3>{{ $t('Sudah punya akun?') }}</h3>
        <p class="small muted">{{ $t('Tambahkan dengan nama penggunanya.') }}</p>
        <div class="row" style="margin-top: 10px">
          <input class="input grow" v-model="handle" :placeholder="$t('@namapengguna')" :aria-label="$t('Nama pengguna teman')" autocapitalize="none" required />
          <button class="btn" :disabled="adding">{{ $t('Tambah teman') }}</button>
        </div>
      </form>
    </section>

    <section v-if="data.incoming.length || data.outgoing.length">
      <h2>{{ $t('Permintaan pertemanan') }}</h2>
      <div v-for="r in data.incoming" :key="r.id" class="row line">
        <p class="grow"><I18nT text="{name} ingin berteman."><template #name><b>{{ r.user.name }}</b> <span class="muted">@{{ r.user.handle }}</span></template></I18nT></p>
        <button class="btn small sun" @click="accept(r)">{{ $t('Terima') }}</button>
        <button class="btn small" @click="dropRequest(r)">{{ $t('Tolak') }}</button>
      </div>
      <div v-for="r in data.outgoing" :key="r.id" class="row line">
        <p class="grow muted"><I18nT text="Menunggu jawaban {name}"><template #name><b>{{ r.user.name }}</b> @{{ r.user.handle }}</template></I18nT></p>
        <button class="link small" @click="dropRequest(r)">{{ $t('Batalkan') }}</button>
      </div>
    </section>

    <section>
      <p v-if="loading" class="muted">{{ $t('Memuat teman…') }}</p>
      <div v-else-if="!data.friends.length" class="empty">
        <h3>{{ $t('Belum ada teman di sini') }}</h3>
        <p class="muted">{{ $t('Buat tautan undangan di atas, lalu kirim ke orang yang ingin kamu ajak.') }}</p>
      </div>
      <article v-for="f in data.friends" :key="f.id" class="friend">
        <div class="row spread">
          <h2>
            {{ f.name }} <span class="handle">@{{ f.handle }}</span>
            <span v-if="f.online" class="tag ok presence" :title="$t('Temu sedang terbuka di Mac-nya')">{{ $t('Online') }}</span>
            <!-- away: Temu terbuka tapi saluran real-time-nya tidak tersambung (server lama tidak mengirim presence) -->
            <span v-else-if="f.presence === 'away'" class="tag warn presence"
              :title="$t('Temu-nya terbuka, tapi sambungannya ke server sedang tersendat. Pesanmu tetap sampai.')">{{ $t('Tersendat') }}</span>
            <span v-else class="tag presence" :title="$t('Temu-nya sedang tertutup, atau statusnya disembunyikan')">{{ $t('Offline') }}</span>
          </h2>
          <div class="row small">
            <button class="btn small" @click="nudging = f">{{ $t('Sapa') }}</button>
            <button class="link danger" @click="removing = f">{{ $t('Hapus teman') }}</button>
          </div>
        </div>
        <p v-if="!f.pets.length" class="muted small">{{ $t('{name} belum punya pet.', { name: f.name }) }}</p>
        <div v-else class="pets">
          <div v-for="p in f.pets" :key="p.id" class="px fpet">
            <PetSprite :src="p.sheet_url" :scale="3" />
            <div>
              <b>{{ p.name }}</b>
              <p v-if="p.bio" class="small muted">{{ p.bio }}</p>
              <template v-if="p.share_status === 'approved'">
                <p class="tag ok">{{ $t('Ada di Mac-mu') }}</p>
                <button class="link small" @click="cancel(p)">{{ $t('Pulangkan') }}</button>
              </template>
              <template v-else-if="p.share_status === 'requested'">
                <p class="tag warn">{{ $t('Menunggu izin') }}</p>
                <button class="link small" @click="cancel(p)">{{ $t('Batalkan') }}</button>
              </template>
              <button v-else class="btn small" @click="ask(f, p)">{{ $t('Minta ke Mac-ku') }}</button>
            </div>
          </div>
        </div>
      </article>
    </section>

    <Modal v-if="nudging" :title="$t('Sapa {name}', { name: nudging.name })" @close="nudging = null">
      <form class="stack" @submit.prevent="sendNudge">
        <div class="row quick" role="group" :aria-label="$t('Sapaan cepat')">
          <button v-for="q in QUICK" :key="q" type="button" class="btn small" :class="{ sun: nudgeText === $t(q) }" @click="nudgeText = $t(q)">{{ $t(q) }}</button>
        </div>
        <label class="field"><span>{{ $t('Pesan') }}</span>
          <input class="input" v-model="nudgeText" maxlength="80" :placeholder="$t('Makan siang yuk')" autofocus />
          <small>{{ $t('Muncul sebagai balon kata pet di Mac-nya. Boleh kosong, nanti pet-nya cuma melambai.') }}</small>
        </label>
        <button class="btn primary">{{ $t('Kirim sapaan') }}</button>
      </form>
    </Modal>
    <Modal v-if="removing" :title="$t('Hapus {name} dari teman?', { name: removing.name })" @close="removing = null">
      <p>{{ $t('Pet yang saling kalian titipkan ikut pulang ke pemiliknya masing-masing.') }}</p>
      <div class="row" style="margin-top: 18px">
        <button class="btn danger" @click="unfriend">{{ $t('Hapus teman') }}</button>
        <button class="btn" @click="removing = null">{{ $t('Batal') }}</button>
      </div>
    </Modal>
  </div>
</template>

<style scoped>
.ways { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 32px; }
.quick { gap: 2px; }
.line { padding: 10px 0; border-bottom: 1px solid var(--langit-tua); }
h2 { margin-bottom: 12px; }
.friend { padding: 20px 0; border-top: 3px solid var(--tinta); }
.friend:first-of-type { border-top: 0; padding-top: 0; }
.handle { font-family: var(--body); font-size: 15px; font-weight: 400; color: var(--tinta-2); }
.presence { font-family: var(--body); vertical-align: middle; margin-left: 4px; }
.pets { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 16px; }
.fpet { display: flex; gap: 12px; padding: 12px; align-items: center; }
.fpet > div { display: grid; gap: 4px; justify-items: start; min-width: 0; }
@media (max-width: 720px) { .ways { grid-template-columns: 1fr; gap: 20px; } }
</style>
