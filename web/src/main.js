import { createApp } from 'vue'
import App from './App.vue'
import { router } from './router.js'
import { I18nT, t } from './i18n.js'
import './style.css'

const app = createApp(App).use(router).component('I18nT', I18nT)
app.config.globalProperties.$t = t // $t dipakai di semua template
// Tunggu rute pertama siap, supaya isi statis di index.html langsung berganti tanpa layar kosong
router.isReady().finally(() => app.mount('#app'))
