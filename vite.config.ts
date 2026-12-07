import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
// ponytail: inline every asset so the build can be folded into one HTML file (see inline.py)
export default defineConfig({ plugins: [react()], base: './', build: { assetsInlineLimit: 1e9, cssCodeSplit: false } })
