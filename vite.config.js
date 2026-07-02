import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { compression } from 'vite-plugin-compression2'
import { visualizer } from 'rollup-plugin-visualizer'

// Performance-focused build configuration:
// - esbuild minification for JS (fast + small)
// - CSS code-split per route so unused route CSS isn't shipped up front
// - gzip + brotli pre-compression of the build output
// - vendor chunk split so the react/react-dom/react-router runtime is
//   cached independently from application code that changes often
// - bundle visualizer report (only in `analyze` mode) to spot bloat
export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    compression({ algorithm: 'gzip', exclude: [/\.(br)$/, /\.(gz)$/] }),
    compression({ algorithm: 'brotliCompress', exclude: [/\.(br)$/, /\.(gz)$/] }),
    mode === 'analyze' &&
      visualizer({ filename: 'dist/stats.html', gzipSize: true, brotliSize: true }),
  ].filter(Boolean),
  build: {
    target: 'es2019',
    minify: 'esbuild',
    cssCodeSplit: true,
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
        },
      },
    },
    chunkSizeWarningLimit: 600,
  },
}))
