<template>
  <div class="ai-test">
    <h2>AI Patch Note Tester</h2>

    <textarea
      v-model="prompt"
      placeholder="Ask about Akai patch changes..."
      rows="4"
    />

    <button @click="send" :disabled="loading">
      {{ loading ? "Thinking..." : "Ask AI" }}
    </button>

    <div v-if="error" class="error">
      {{ error }}
    </div>

    <pre v-if="reply" class="result">
{{ reply }}
    </pre>
  </div>
</template>

<script setup>
import { ref } from "vue";

const prompt = ref("Summarize Akai latest patch changes");
const reply = ref("");
const loading = ref(false);
const error = ref("");
const send = async () => {
  loading.value = true;
  reply.value = "";
  error.value = "";

  try {
    const res = await fetch("http://localhost:3001/api/akai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prompt: prompt.value
      })
    });

    if (!res.ok) throw new Error("API error");

    const data = await res.json();
    reply.value = data.reply;
  } catch (err) {
    error.value = "Failed to reach AI server";
  }

  loading.value = false;
};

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

h2 {
  margin-bottom: 16px;
}

textarea {
  width: 100%;
  padding: 12px;
  border-radius: 8px;
  border: 1px solid #333;
  background: #111;
  color: white;
  resize: vertical;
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

.result {
  margin-top: 16px;
  padding: 14px;
  background: #151515;
  border-radius: 8px;
  white-space: pre-wrap;
  font-size: 14px;
}

.error {
  margin-top: 12px;
  color: #ff4d4d;
}
</style>
