<template>
  <div class="ai-test">
    <h2>Latest MLBB Patch</h2>

    <button @click="loadPatch" :disabled="loading">
      {{ loading ? "Loading..." : "Get Latest Patch" }}
    </button>

    <div v-if="patch" class="patch-card">
      <p class="patch-time">Updated: {{ savedTime }}</p>
      <pre class="patch-text">{{ patch }}</pre>
    </div>

    <p v-else class="no-patch">No patch data yet</p>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue"
import { getLatestPatch } from "./patchService"

const patch = ref(null)
const savedTime = ref(null)
const loading = ref(false)

async function loadPatch() {
  loading.value = true
  const result = await getLatestPatch()
  patch.value = result

  const now = new Date()
  const formattedTime = now.toLocaleDateString("en-GB") + " " + now.toLocaleTimeString("en-GB")
  savedTime.value = formattedTime

  localStorage.setItem("latestPatch", result)
  localStorage.setItem("latestPatchTime", formattedTime)

  loading.value = false
}

onMounted(() => {
  const savedPatch = localStorage.getItem("latestPatch")
  const savedPatchTime = localStorage.getItem("latestPatchTime")

  if (savedPatch) patch.value = savedPatch
  if (savedPatchTime) savedTime.value = savedPatchTime
})
</script>

<style scoped>
.ai-test {
  max-width: 700px;
  margin: 40px auto;
  padding: 20px;
  background: #0f0f0f;
  color: white;
  border-radius: 12px;
  font-family: system-ui, sans-serif;
}

button {
  margin-top: 12px;
  padding: 10px 16px;
  border-radius: 8px;
  border: none;
  cursor: pointer;
  font-weight: 600;
  background: #f5b942;
  color: #000;
}

button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.patch-card {
  margin-top: 20px;
  padding: 16px;
  background: #151515;
  border-radius: 12px;
}

.patch-time {
  font-size: 0.8em;
  color: #aaa;
  margin-bottom: 10px;
}

.patch-text {
  white-space: pre-wrap;
  font-size: 14px;
}

.no-patch {
  margin-top: 12px;
  color: #ccc;
}
</style>