// Builds the whole site into ONE self-contained HTML file (JS, CSS and fonts inlined).
// Usage: npm run build:html  →  dist-html/index.html
import { readFileSync } from 'node:fs'
import { defineConfig, mergeConfig, type Plugin } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
import base from './vite.config'

/** Inline the favicon too, so the file works when opened straight from disk */
const inlineFavicon: Plugin = {
  name: 'inline-favicon',
  enforce: 'post',
  transformIndexHtml(html) {
    const svg = readFileSync(new URL('./public/favicon.svg', import.meta.url), 'utf8')
    return html.replace(/href="\.?\/favicon\.svg"/, `href="data:image/svg+xml,${encodeURIComponent(svg)}"`)
  },
}

export default mergeConfig(
  base,
  defineConfig({
    plugins: [inlineFavicon, viteSingleFile()],
    build: { outDir: 'dist-html', assetsInlineLimit: 100_000_000 },
  }),
)
