import { defineConfig } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'

// Relative Pfade, damit die Seite auch unter /Rezeptmacher/ läuft.
export default defineConfig({ base: './', plugins: [svelte()] })
