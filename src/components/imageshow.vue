<script setup>
import { ref } from 'vue'

// ✅ Load all .webp images from physical folder
const imageMap = import.meta.glob('../assets/physical/*.webp', {
  eager: true,
  query: '?url',
  import: 'default'
})

// Convert to array for display
const images = Object.entries(imageMap).map(([path, url]) => ({
  name: path.split('/').pop(),
  url
}))

// Example: display a specific one
const selectedImage = ref(images.find(i => i.name === 'Blade_of_Despair.webp'))
</script>

<template>
  <div class="container">
    <h2>Showing: {{ selectedImage?.name }}</h2>
    <img v-if="selectedImage" :src="selectedImage.url" class="image" />

    <!-- OR show all -->
    <!--
    <div class="grid">
      <div v-for="img in images" :key="img.name">
        <img :src="img.url" class="image" />
        <p>{{ img.name }}</p>
      </div>
    </div>
    -->
  </div>
</template>

<style scoped>
.container {
  text-align: center;
}
.image {
  width: 120px;
  margin: 10px;
  object-fit: contain;
}
.grid {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 16px;
}
</style>
