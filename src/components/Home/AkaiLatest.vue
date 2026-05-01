<template>
  <div class="ai-test">
    <h2>Akai Hero Info</h2>

    <button @click="loadHero" :disabled="loading">
      {{ loading ? "Loading..." : "Load Hero" }}
    </button>

    <div v-if="hero" class="hero-card">
      <p v-if="savedTime" class="time">Updated: {{ savedTime }}</p>

      <div class="hero-content">
        <!-- Stats Column -->
        <div class="stats">
          <div class="stat-row"><span class="attr">HP:</span> <span class="value">{{ hero.stats.hp }}</span></div>
          <div class="stat-row"><span class="attr">HP Regen:</span> <span class="value">{{ hero.stats.hpRegen }}</span></div>
          <div class="stat-row"><span class="attr">Mana:</span> <span class="value">{{ hero.stats.mana }}</span></div>
          <div class="stat-row"><span class="attr">Mana Regen:</span> <span class="value">{{ hero.stats.manaRegen }}</span></div>
          <div class="stat-row"><span class="attr">Physical Attack:</span> <span class="value">{{ hero.stats.physicalAttack }}</span></div>
          <div class="stat-row"><span class="attr">Physical Defense:</span> <span class="value">{{ hero.stats.physicalDefense }}</span></div>
          <div class="stat-row"><span class="attr">Magic Power:</span> <span class="value">{{ hero.stats.magicPower }}</span></div>
          <div class="stat-row"><span class="attr">Magic Defense:</span> <span class="value">{{ hero.stats.magicDefense }}</span></div>
          <div class="stat-row"><span class="attr">Attack Speed:</span> <span class="value">{{ hero.stats.attackSpeed }}</span></div>
          <div class="stat-row"><span class="attr">Movement Speed:</span> <span class="value">{{ hero.stats.movementSpeed }}</span></div>
        </div>

        <!-- Image Column -->
        <div>
         <img :src="hero.imageBase64 || `/.netlify/functions/mlbb-image?url=${encodeURIComponent(hero.image)}`" class="hero-img" />
          <h2>{{ hero.name }}</h2>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue"
import axios from "axios"

const hero = ref(null)
const savedTime = ref(null)
const loading = ref(false)

async function saveHeroImage(url) {
  const response = await fetch(url)
  const blob = await response.blob()
  return new Promise((resolve) => {
    const reader = new FileReader()
    reader.onloadend = () => resolve(reader.result) // Base64 string
    reader.readAsDataURL(blob)
  })
}

async function imageToBase64(url) {
  const response = await fetch(url)
  const blob = await response.blob()
  return new Promise((resolve) => {
    const reader = new FileReader()
    reader.onloadend = () => resolve(reader.result) // Base64 string
    reader.readAsDataURL(blob)
  })
}
async function loadHero() {
  loading.value = true;

  const res = await axios.get("/.netlify/functions/mlbb-hero-akai");
  const heroData = res.data;

  // Try converting image to Base64, but don't break if it fails
  try {
    heroData.imageBase64 = await imageToBase64(heroData.image);
  } catch (err) {
    console.warn("Failed to load hero image, skipping.", err);
    heroData.imageBase64 = null; // just skip image
  }

  hero.value = heroData;

  const now = new Date();
  const formattedTime =
    now.toLocaleDateString("en-GB") + " " + now.toLocaleTimeString("en-GB");
  savedTime.value = formattedTime;

  // Save stats + optional Base64 image to localStorage
  localStorage.setItem("heroData", JSON.stringify(heroData));
  localStorage.setItem("heroTime", formattedTime);

  loading.value = false;
}

onMounted(() => {
  const savedHero = localStorage.getItem("heroData")
  const savedHeroTime = localStorage.getItem("heroTime")

  if (savedHero) hero.value = JSON.parse(savedHero) // contains stats + image URL
  if (savedHeroTime) savedTime.value = savedHeroTime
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

.hero-card {
  margin-top: 20px;
  padding: 16px;
  background: #151515;
  border-radius: 12px;
}

.time {
  font-size: 0.8em;
  color: #aaa;
  margin-bottom: 10px;
}

.hero-content {
  display: flex;
  gap: 20px;
  align-items: flex-start;
}

.stats {
  display: grid;
  font-size: 14px;
}

.stat-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 4px;
}

.attr {
  font-weight: bold;
}

.hero-img {
  width: 150px;
  height: 150px;
  object-fit: cover;
  border-radius: 12px;
  margin-bottom: 8px;
   object-position: top; /* show top part of the image */ 
}
</style>