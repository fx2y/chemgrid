/// <reference types="vitest/config" />
import { defineConfig } from 'vite'

export default defineConfig({
  // Build configuration
  build: {
    outDir: 'dist',
    sourcemap: true,
    target: 'es2022',
    rollupOptions: {
      output: {
        manualChunks: {
          pixi: ['pixi.js'],
        },
      },
    },
    // Optimize for game assets
    assetsDir: 'assets',
    copyPublicDir: true,
  },

  // Development server configuration
  server: {
    port: 5173,
    host: true, // Allow external connections for mobile testing
    open: false,
    hmr: {
      overlay: true,
    },
  },

  // Preview server configuration
  preview: {
    port: 4173,
    host: true,
  },

  // PixiJS optimizations
  optimizeDeps: {
    include: ['pixi.js'],
    esbuildOptions: {
      target: 'es2022',
    },
  },

  // Asset handling
  assetsInclude: [
    '**/*.png',
    '**/*.jpg',
    '**/*.jpeg',
    '**/*.gif',
    '**/*.svg',
    '**/*.webp',
  ],

  // CSS configuration
  css: {
    devSourcemap: true,
  },

  // Vitest configuration
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    exclude: ['node_modules', 'dist', '.git', '.cache'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/',
        'src/test/',
        '**/*.{test,spec}.{ts,tsx}',
        '**/*.d.ts',
      ],
    },
    // Mobile game specific test timeout
    testTimeout: 10000,
    hookTimeout: 10000,
  },

  // Define global constants for development
  define: {
    __DEV__: JSON.stringify(process.env.NODE_ENV === 'development'),
    __PROD__: JSON.stringify(process.env.NODE_ENV === 'production'),
  },

  // Resolve configuration
  resolve: {
    alias: {
      '@': '/src',
      '@/types': '/src/types',
      '@/core': '/src/core',
      '@/logic': '/src/logic',
      '@/view': '/src/view',
      '@/input': '/src/input',
      '@/ui': '/src/ui',
      '@/services': '/src/services',
    },
  },
})
