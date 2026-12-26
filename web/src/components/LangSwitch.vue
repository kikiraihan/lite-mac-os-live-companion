<script setup>
// Tombol ganti bahasa: menampilkan bahasa tujuan (EN saat berbahasa Indonesia, dan sebaliknya).
import { computed } from 'vue'
import { lang, setLang } from '../i18n.js'

const other = computed(() => (lang.value === 'id'
  ? { id: 'en', label: 'EN', title: 'Switch to English' }
  : { id: 'id', label: 'ID', title: 'Ganti ke bahasa Indonesia' }))
</script>

<template>
  <button type="button" class="link lang" :lang="other.id" :title="other.title" :aria-label="`${other.label}: ${other.title}`"
    @click="setLang(other.id)">{{ other.label }}</button>
</template>
