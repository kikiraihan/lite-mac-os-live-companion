<script setup>
import { onMounted, ref } from 'vue'
import Modal from '../components/Modal.vue'
import PetSprite from '../components/PetSprite.vue'
import { api } from '../api.js'
import { t } from '../i18n.js'
import { fail, refreshFloor, toast } from '../store.js'

const mine = ref([]), guests = ref([]), incoming = ref([]), lent = ref([])
const loading = ref(true), removing = ref(null)
const ORIGIN = { template: 'Bawaan', drawn: 'Gambar sendiri', ai: 'Dari foto', upload: 'Dari foto' }

async function load() {
  try {
    const [p, r] = await Promise.all([api.get('/pets'), api.get('/pet-requests')])
    mine.value = p.mine; guests.value = p.guests
    incoming.value = r.incoming; lent.value = r.lent
  } catch (e) { fail(e) }
  loading.value = false
}
onMounted(load)

async function setOnMac(p, on) {
  try {
    if (p.mine) await api.patch('/pets/' + p.id, { on_mac: on })
    else await api.patch('/pet-requests/' + p.share_id, { on_mac: on })
    p.on_mac = on
    refreshFloor()
  } catch (e) { fail(e) }
}
async function remove() {
  const p = removing.value
  try {
    await api.del('/pets/' + p.id)
    toast(t('{name} dilepas', { name: p.name }))
    removing.value = null
    await load(); refreshFloor()
  } catch (e) { fail(e) }
}
async function sendHome(p) {
  try {
    await api.del('/pet-requests/' + p.share_id)
    toast(t('{name} dipulangkan ke {owner}', { name: p.name, owner: p.owner.name }))
    await load(); refreshFloor()
  } catch (e) { fail(e) }
}
async function approve(r) {
  try {
    await api.post(`/pet-requests/${r.id}/approve`)
    toast(t('{name} sekarang ikut tampil di Mac {friend}', { name: r.pet.name, friend: r.user.name }))
    load()
  } catch (e) { fail(e) }
}
async function decline(r, recalled) {
  try {
    await api.del('/pet-requests/' + r.id)
    toast(recalled ? t('{name} dipanggil pulang', { name: r.pet.name }) : t('Permintaan ditolak'))
    load()
  } catch (e) { fail(e) }
}
</script>

<template>
  <div class="stack" style="--gap: 36px">
    <div class="row spread">
      <div>
        <h1>{{ $t('Pet-ku') }}</h1>
        <p class="muted">{{ $t('Yang dinyalakan "Tampil di Mac" berjalan di layar Mac-mu, dan di lantai halaman ini.') }}</p>
      </div>
      <RouterLink class="btn primary" to="/studio">{{ $t('Bikin pet baru') }}</RouterLink>
    </div>

    <section v-if="incoming.length" class="px card requests">
      <h3>{{ $t('Ada yang meminta pet-mu') }}</h3>
      <div v-for="r in incoming" :key="r.id" class="row req">
        <PetSprite :src="r.pet.sheet_url" anim="wave" :scale="1.5" />
        <p class="grow"><I18nT text="{friend} ingin {name} tampil di Mac-nya."><template #friend><b>{{ r.user.name }}</b></template><template #name>{{ r.pet.name }}</template></I18nT></p>
        <button class="btn small sun" @click="approve(r)">{{ $t('Izinkan') }}</button>
        <button class="btn small" @click="decline(r, false)">{{ $t('Tolak') }}</button>
      </div>
    </section>

    <section>
      <p v-if="loading" class="muted">{{ $t('Memanggil pet-mu…') }}</p>
      <div v-else-if="!mine.length" class="empty">
        <h3>{{ $t('Belum ada pet') }}</h3>
        <p class="muted">{{ $t('Pilih pet bawaan, gambar sendiri, atau buat dari fotomu.') }}</p>
        <RouterLink class="btn primary" to="/studio" style="margin-top: 14px">{{ $t('Bikin pet pertama') }}</RouterLink>
      </div>
      <div v-else class="shelf">
        <article v-for="p in mine" :key="p.id" class="px pet">
          <RouterLink :to="'/pet/' + p.id" class="face" :aria-label="$t('Ubah {name}', { name: p.name })">
            <PetSprite :src="p.sheet_url" :anim="p.on_mac ? 'idle' : 'sleep'" :scale="3" />
          </RouterLink>
          <div class="info">
            <h3>{{ p.name }}</h3>
            <p class="small muted">{{ $t(ORIGIN[p.origin] || 'Buatan sendiri') }}<template v-if="p.bio"> · {{ p.bio }}</template></p>
            <p v-if="p.hidden" class="tag bad">{{ $t('Disembunyikan admin') }}</p>
            <label class="switch small">
              <input type="checkbox" :checked="p.on_mac" @change="setOnMac(p, $event.target.checked)" />
              <i></i> {{ $t('Tampil di Mac') }}
            </label>
            <div class="row small acts">
              <RouterLink :to="'/pet/' + p.id">{{ $t('Ubah gambar') }}</RouterLink>
              <button class="link danger" @click="removing = p">{{ $t('Lepas') }}</button>
            </div>
          </div>
        </article>
      </div>
    </section>

    <section v-if="guests.length">
      <h2>{{ $t('Titipan teman') }}</h2>
      <div class="shelf">
        <article v-for="p in guests" :key="p.id" class="px pet">
          <div class="face"><PetSprite :src="p.sheet_url" :anim="p.on_mac ? 'idle' : 'sleep'" :scale="3" /></div>
          <div class="info">
            <h3>{{ p.name }}</h3>
            <p class="small muted">{{ $t('Milik {name}', { name: p.owner.name }) }}</p>
            <label class="switch small">
              <input type="checkbox" :checked="p.on_mac" @change="setOnMac(p, $event.target.checked)" />
              <i></i> {{ $t('Tampil di Mac') }}
            </label>
            <div class="row small acts"><button class="link" @click="sendHome(p)">{{ $t('Pulangkan') }}</button></div>
          </div>
        </article>
      </div>
    </section>

    <section v-if="lent.length">
      <h2>{{ $t('Sedang main di Mac teman') }}</h2>
      <div v-for="r in lent" :key="r.id" class="row req line">
        <PetSprite :src="r.pet.sheet_url" anim="walk" :scale="1.5" />
        <p class="grow"><I18nT text="{name} ada di Mac {friend}."><template #name>{{ r.pet.name }}</template><template #friend><b>{{ r.user.name }}</b></template></I18nT></p>
        <button class="btn small" @click="decline(r, true)">{{ $t('Panggil pulang') }}</button>
      </div>
    </section>

    <Modal v-if="removing" :title="$t('Lepas {name}?', { name: removing.name })" @close="removing = null">
      <p>{{ $t('{name} akan hilang dari akunmu, dari Mac-mu, dan dari Mac teman yang menitipnya. Ini tidak bisa dibatalkan.', { name: removing.name }) }}</p>
      <div class="row" style="margin-top: 18px">
        <button class="btn danger" @click="remove">{{ $t('Lepas {name}', { name: removing.name }) }}</button>
        <button class="btn" @click="removing = null">{{ $t('Batal') }}</button>
      </div>
    </Modal>
  </div>
</template>

<style scoped>
.shelf { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 20px; margin-top: 4px; }
.pet { display: flex; gap: 16px; padding: 16px; align-items: flex-start; }
.face { flex: none; background: var(--langit); padding: 0 4px; border-bottom: 3px solid var(--tinta); display: block; }
.info { min-width: 0; display: grid; gap: 6px; justify-items: start; }
.info h3 { overflow-wrap: anywhere; }
.acts { gap: 14px; margin-top: 2px; }
h2 { margin-bottom: 14px; }
.requests { background: #fff6cf; }
.requests h3 { margin-bottom: 8px; }
.req { padding: 8px 0; }
.req.line { border-bottom: 1px solid var(--langit-tua); }
</style>
