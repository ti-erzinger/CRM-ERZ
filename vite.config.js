import base44 from "@base44/vite-plugin"
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import localBackend from './dev-backend/plugin.mjs'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    // Backend local de desenvolvimento. Só se monta com LOCAL_BACKEND=1
    // (npm run dev:local); fora disso é um no-op e o app fala com o Base44.
    localBackend(),
    base44({
      // Support for legacy code that imports the base44 SDK with @/integrations, @/entities, etc.
      // can be removed if the code has been updated to use the new SDK imports from @base44/sdk
      legacySDKImports: process.env.BASE44_LEGACY_SDK_IMPORTS === 'true',
      hmrNotifier: true,
      navigationNotifier: true,
      analyticsTracker: true,
      visualEditAgent: true
    }),
    react(),
  ]
});
