import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  test: {
    include: ['__tests__/**/*.test.ts'],
    environment: 'jsdom',
    globals: true,
    alias: {
      '@': path.resolve(__dirname, './')
    }
  }
})
