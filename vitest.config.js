import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/**/*.test.js'],
    environment: 'node',
    reporters: ['verbose'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.js'],
      reporter: ['text', 'html', 'json-summary'],
      reportsDirectory: 'coverage',
      // Umbrales tomados de los criterios de aceptación (docs/02-criterios-aceptacion.md, CA-05).
      thresholds: { statements: 90, branches: 85, functions: 90, lines: 90 },
    },
  },
});
