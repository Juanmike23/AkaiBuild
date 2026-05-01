<!-- src/components/ChatAI.vue -->
<template>
  <div class="chat-wrapper">
    <div class="chat-window" ref="chatWindow">
      <div v-for="(msg, index) in messages" :key="index" :class="msg.role">
        <p>{{ msg.content }}</p>
      </div>
      <div v-if="isTyping" class="typing">AI is typing...</div>
    </div>
  
  

    <div class="input-area">
  <input
    v-model="url"
    placeholder="Paste article URL..."
  />
  <button @click="loadUrl">Load</button>
</div>

<div class="input-area">
  <input
    v-model="input"
    @keyup.enter="sendMessage"
    placeholder="Ask about the page..."
  />
  <button @click="sendMessage">Send</button>
</div>


  </div>
</template>

<script setup>
import { ref, nextTick } from "vue"
import axios from "axios"
import { sendMessageToAI } from "./chatService.js"

const input = ref("")
const url = ref("")
const messages = ref([])
const pageContent = ref("")
const isTyping = ref(false)
const chatWindow = ref(null)

async function loadUrl() {
  if (!url.value) return

  isTyping.value = true


const res = await axios.post("/.netlify/functions/summarize", { url: url.value })

  pageContent.value = res.data.summary

  messages.value.push({
    role: "ai",
    content: "Page loaded. Ask me anything about it."
  })

  isTyping.value = false
}

async function sendMessage() {
  const text = input.value.trim()
  if (!text) return

  messages.value.push({ role: "user", content: text })
  input.value = ""
  isTyping.value = true

  const reply = await sendMessageToAI(
    `Use this page context:\n${pageContent.value}\n\nQuestion: ${text}`,
    messages.value
  )

  messages.value.push({ role: "ai", content: reply })
  isTyping.value = false

  await nextTick()
  chatWindow.value.scrollTop = chatWindow.value.scrollHeight
}
</script>

<style scoped>
.chat-wrapper {
  width: 100%;
  max-width: 600px;
  margin: auto;
  display: flex;
  flex-direction: column;
  border: 1px solid #ccc;
  border-radius: 8px;
  overflow: hidden;
  height: 500px;
}

.chat-window {
  flex: 1;
  padding: 16px;
  overflow-y: auto;
  background: #f9f9f9;
}

.user {
  text-align: right;
  margin: 8px 0;
  color: #007bff;
}

.ai {
  text-align: left;
  margin: 8px 0;
  color: #28a745;
}

.typing {
  font-style: italic;
  color: #888;
  margin: 4px 0;
}

.input-area {
  display: flex;
  border-top: 1px solid #ccc;
}

input {
  flex: 1;
  padding: 12px;
  border: none;
  outline: none;
}

button {
  padding: 12px 16px;
  border: none;
  background: #007bff;
  color: white;
  cursor: pointer;
}
</style>