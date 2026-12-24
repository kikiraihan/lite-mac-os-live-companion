import { createApp } from 'vue'
import App from './App.vue'
import { router } from './router.js'
import './style.css'

const app = createApp(App).use(router)
// Tunggu rute pertama siap, supaya isi statis di index.html langsung berganti tanpa layar kosong
router.isReady().finally(() => app.mount('#app'))
