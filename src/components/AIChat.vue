<template>
  <div class="chat-container">
    <div class="messages">
      <div v-for="msg in messages" :key="msg.id" :class="msg.user">
        {{ msg.text }}
      </div>
    </div>
    <input v-model="userMessage" @keyup.enter="sendMessage" placeholder="Type a message..." />
  </div>
</template>

<script setup>
import { ref } from 'vue'

const messages = ref([])
const userMessage = ref('')

async function sendMessage() {
  if (!userMessage.value.trim()) return;

  messages.value.push({ id: Date.now(), text: userMessage.value, user: 'user' });

  try {
    const response = await fetch('http://localhost:3000/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: userMessage.value })
    });

    const data = await response.json();
    messages.value.push({ id: Date.now() + 1, text: data.reply, user: 'bot' });
  } catch (err) {
    messages.value.push({ id: Date.now() + 1, text: 'Error contacting server', user: 'bot' });
  }

  userMessage.value = '';
}
</script>

<style scoped>
.chat-container { display: flex; flex-direction: column; height: 100vh; }
.messages { flex: 1; overflow-y: auto; padding: 10px; }
.user { text-align: right; }
.bot { text-align: left; }
input { padding: 10px; border: 1px solid #ccc; }
</style>