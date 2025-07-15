<script setup>
import { ref } from 'vue'


// ✅ Import all .webp images from physical folder (Vite 5+ syntax)
const imageMap = import.meta.glob('../assets/physical/*.webp', {
  eager: true,
  query: '?url',
  import: 'default'
})

// Convert to array: [{ name: 'Blade_of_Despair.webp', url: '...' }]
const images = Object.entries(imageMap).map(([path, url]) => ({
  name: path.split('/').pop(),
  url
}))



// Reactive state
const isModalOpen = ref(false)
const selectedImage = ref(null)
const emit = defineEmits(['update:modelValue'])

function openModal() {
  isModalOpen.value = true
}
function closeModal() {
  isModalOpen.value = false
}
function selectImage(img) {
  selectedImage.value = img
  emit('update:modelValue', img.name) // emit only name to parent
  closeModal()
}
</script>

<template>
  <div>
    <!-- Circle button with selected image or "+" -->
    <button class="circle-button" @click="openModal">
      <template v-if="selectedImage">
        <img :src="selectedImage.url" class="slot-image" />
      </template>
      <template v-else>+</template>
    </button>

    <!-- Modal -->
    <div v-if="isModalOpen" class="modal-overlay" @click="closeModal">
      <div class="modal-content" @click.stop>
        <h3>Select an Item</h3>
        <div class="image-grid">
          <img
            v-for="img in images"
            :key="img.name"
            :src="img.url"
            :alt="img.name"
            class="option-image"
            @click="selectImage(img)"
          />
        </div>
        <button @click="closeModal">Cancel</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.circle-button {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background-color: #42b983;
  color: white;
  font-size: 20px;
  font-weight: bold;
  border: none;
  overflow: hidden;
  padding: 0; /* ✅ No padding */
  display: flex;
  justify-content: center;
  align-items: center;
}


.slot-image {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background-color: rgba(0,0,0,0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  padding: 20px;
  border-radius: 8px;
  width: 320px;
  text-align: center;
}

.image-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  justify-content: center;
  margin: 10px 0;
}

.option-image {
  width: 60px;
  height: 60px;
  object-fit: contain;
  border-radius: 6px;
  cursor: pointer;
  transition: transform 0.2s;
}
.option-image:hover {
  transform: scale(1.1);
}
</style>
