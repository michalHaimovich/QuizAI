
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite' // <-- הוספנו את הייבוא הזה

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(), // <-- והפעלנו אותו כאן
  ],
})
