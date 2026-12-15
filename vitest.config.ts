import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: { include: ['tests/rules/**/*.test.ts'], environment: 'node', coverage: { reporter: ['text', 'json', 'html'] } }
})
