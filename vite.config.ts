import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// Builds the whole dashboard into one file: dist/index.html
export default defineConfig({
  plugins: [react(), viteSingleFile()],
})
