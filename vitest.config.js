import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/**/*.test.js'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.js'],
      exclude: ['src/server.js'], // solo hace listen()
      reporter: ['text', 'html', 'lcov', 'json-summary'],
    },
  },
});
