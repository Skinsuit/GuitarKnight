// Build settings: Svelte, and a single self-contained index.html (so the app works offline and can be
// opened straight from a file). `base: './'` lets it run from any folder, such as /GuitarKnight/ on GitHub Pages.
import { defineConfig } from 'vitest/config';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { viteSingleFile } from 'vite-plugin-singlefile';

export default defineConfig({
  base: './',
  plugins: [svelte(), viteSingleFile()],
  test: { include: ['src/**/*.test.ts'] }
});
