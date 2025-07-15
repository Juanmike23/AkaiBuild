<script setup>
import { ref } from 'vue'



// List of items
const items = ref(['Item 1', 'Item 2', 'Item 3']) 

// Reactive state to show/hide modal
const isModalOpen = ref(false)

// Function to open modal
function openModal() {
  isModalOpen.value = true
}

// Function to close modal
function closeModal() {
  isModalOpen.value = false
}
</script>

<template>
  <div>
    <!-- Button to open modal -->
    <button @click="openModal">Open Modal</button>

    <!-- Modal overlay -->
    <div v-if="isModalOpen" class="modal-overlay" @click="closeModal">
      <!-- Modal content -->
      <div class="modal-content" @click.stop>
        <h2>Hello from the Modal!</h2>
        <p>This is some modal content.</p>
        <li v-for="(item, index) in items" :key="index">
          {{ item }}
        </li>
        <button @click="closeModal">Close</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background-color: rgba(0, 0, 0, 0.5);

  display: flex;
  justify-content: center;
  align-items: center;

  z-index: 1000;
}

.modal-content {
  background: white;
  padding: 20px;
  border-radius: 8px;
  max-width: 400px;
  width: 90%;
  box-shadow: 0 5px 15px rgba(0,0,0,0.3);
}
</style>
