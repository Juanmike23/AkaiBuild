import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vite.dev/config/

function getImagePath(fileName) {
  return new URL(`../assets/physical/${fileName}`, import.meta.url).href
}

export default defineConfig({
  plugins: [vue()],
})
