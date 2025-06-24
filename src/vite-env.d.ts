/// <reference types="vite/client" />

// Global constants defined in vite.config.ts
declare const __DEV__: boolean
declare const __PROD__: boolean

// Environment variables
interface ImportMetaEnv {
  readonly VITE_APP_TITLE: string
  // Add more env variables here as needed
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
