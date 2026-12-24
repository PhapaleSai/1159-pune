import { defineConfig } from 'vite'

export default defineConfig({
  build: { target: 'es2020', assetsInlineLimit: 0 },
  test: {
    environment: 'node',
    environmentMatchGlobs: [['tests/text.test.js', 'jsdom'], ['tests/meta.test.js', 'node']]
  }
})
