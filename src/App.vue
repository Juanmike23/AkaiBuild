<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'
import Slot from './components/Slot.vue'
import ImageShow from './components/imageshow.vue'

// Reactive states
const slots = ref([null, null, null, null, null, null])
const savedData = ref([])

// 🟢 Replace this with your actual SheetDB API URL
import { SHEET_API } from './config/sheet.js'

// 📤 Save current build to Google Sheet
async function saveSlots() {
  const payload = {
    slot1: slots.value[0] || '',
    slot2: slots.value[1] || '',
    slot3: slots.value[2] || '',
    slot4: slots.value[3] || '',
    slot5: slots.value[4] || '',
    slot6: slots.value[5] || '',
  }

  try {
    await axios.post(SHEET_API, { data: payload })
    await fetchSavedData()
    slots.value = [null, null, null, null, null, null]
    alert('Build saved to Google Sheets!')
  } catch (err) {
    console.error('Save error:', err)
    alert('Failed to save build.')
  }
}

// 📥 Fetch all saved builds from Google Sheet
async function fetchSavedData() {
  try {
    const res = await axios.get(SHEET_API)
    savedData.value = res.data.map(row => [
      row.slot1 || null,
      row.slot2 || null,
      row.slot3 || null,
      row.slot4 || null,
      row.slot5 || null,
      row.slot6 || null
    ])
  } catch (err) {
    console.error('Fetch error:', err)
    savedData.value = []
  }
}

// ⏱️ Load saved builds on first load
onMounted(() => {
  fetchSavedData()
})
</script>

<template>
  <ImageShow />

  <div class="container">
    <div class="row">
      <Slot 
        v-for="(value, index) in slots" 
        :key="index" 
        v-model="slots[index]" 
      />
    </div>

    <button class="save-button" @click="saveSlots">Save to Google Sheets</button>

    <div class="saved-data">
      <h3>Saved Builds:</h3>
      <ul>
        <li v-for="(row, i) in savedData" :key="i">
          Build {{ i + 1 }}:
          <span v-for="(item, j) in row" :key="j">
            {{ item || '–' }}<span v-if="j < row.length - 1">, </span>
          </span>
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.container {
  text-align: center;
  margin-top: 30px;
}
.row {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
}
.save-button {
  margin-top: 20px;
  padding: 10px 20px;
  background-color: #35495e;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
}
.saved-data {
  margin-top: 30px;
  text-align: left;
  max-width: 600px;
  margin-inline: auto;
}
</style>
