<script setup>
import { reactive, ref } from 'vue'
import { api } from '../api.js'
import { t } from '../i18n.js'
import { fail, session, toast } from '../store.js'

const profile = reactive({ name: session.user.name, handle: session.user.handle })
const pw = reactive({ current_password: '', new_password: '' })
const busy = ref(false)
const hidePresence = ref(!!session.user.hide_presence)

async function savePresence() {
  try {
    session.user = (await api.patch('/auth/me', { hide_presence: hidePresence.value })).user
    toast(hidePresence.value ? t('Status online-mu disembunyikan') : t('Teman bisa melihat kamu online lagi'))
  } catch (e) {
    hidePresence.value = !!session.user.hide_presence
    fail(e)
  }
}

async function saveProfile() {
  busy.value = true
  try {
    session.user = (await api.patch('/auth/me', profile)).user
    toast(t('Profil disimpan'))
  } catch (e) { fail(e) }
  busy.value = false
}
async function savePassword() {
  busy.value = true
  try {
    await api.post('/auth/password', pw)
    pw.current_password = pw.new_password = ''
    toast(t('Password diganti. Browser lain dikeluarkan.'))
  } catch (e) { fail(e) }
  busy.value = false
}
</script>

<template>
  <div class="stack account" style="--gap: 36px">
    <div>
      <h1>{{ $t('Akun') }}</h1>
      <p class="muted">{{ session.user.email }}</p>
    </div>
    <form class="stack" @submit.prevent="saveProfile">
      <h2>{{ $t('Profil') }}</h2>
      <label class="field"><span>{{ $t('Nama panggilan') }}</span>
        <input class="input" v-model="profile.name" maxlength="40" required />
      </label>
      <label class="field"><span>{{ $t('Nama pengguna') }}</span>
        <input class="input" v-model="profile.handle" maxlength="20" pattern="[a-z0-9_]{3,20}" autocapitalize="none" required />
        <small>{{ $t('Teman mencarimu dengan nama ini.') }}</small>
      </label>
      <div><button class="btn primary" :disabled="busy">{{ $t('Simpan profil') }}</button></div>
    </form>
    <section class="stack">
      <h2>{{ $t('Privasi') }}</h2>
      <div class="field">
        <label class="switch"><input type="checkbox" v-model="hidePresence" @change="savePresence" /><i></i> {{ $t('Sembunyikan status online-ku') }}</label>
        <small>{{ $t('Teman selalu melihatmu offline, walaupun Temu sedang terbuka di Mac-mu. Pesan tetap sampai seperti biasa.') }}</small>
      </div>
    </section>
    <form class="stack" @submit.prevent="savePassword">
      <h2>{{ $t('Ganti password') }}</h2>
      <label class="field"><span>{{ $t('Password sekarang') }}</span>
        <input class="input" type="password" v-model="pw.current_password" autocomplete="current-password" required />
      </label>
      <label class="field"><span>{{ $t('Password baru') }}</span>
        <input class="input" type="password" v-model="pw.new_password" minlength="8" autocomplete="new-password" required />
        <small>{{ $t('Minimal 8 karakter.') }}</small>
      </label>
      <div><button class="btn" :disabled="busy">{{ $t('Ganti password') }}</button></div>
    </form>
  </div>
</template>

<style scoped>
.account { max-width: 440px; }
</style>
