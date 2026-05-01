<template>
  <div class="container">
    <h2>Webpage Summarizer</h2>

    <input
      v-model="url"
      placeholder="Paste webpage link..."
    />

    <button @click="summarize">
      Summarize
    </button>

    <div v-if="loading">Summarizing...</div>

    <div v-if="summary" class="result">
      <h3>Summary</h3>
      <p>{{ summary }}</p>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue"
import axios from "axios"

const url = ref("")
const summary = ref("")
const loading = ref(false)

async function summarize() {
  loading.value = true

  const res = await axios.post("http://localhost:3000/api/summarize", {
    url: url.value
  })

  summary.value = res.data.summary
  loading.value = false
}
</script>