import { defineConfig } from 'tsup';

export default defineConfig([
  // ESM and CJS for npm package
  {
    entry: ['src/index.ts'],
    format: ['esm', 'cjs'],
    dts: true,
    sourcemap: true,
    clean: true,
    outDir: 'dist',
  },
  // IIFE for browser <script> tag (Shopify Custom Liquid)
  {
    entry: ['src/index.ts'],
    format: ['iife'],
    globalName: 'ResultFlowAnalytics',
    outDir: 'dist',
    outExtension: () => ({ js: '.min.js' }),
    minify: true,
    sourcemap: false,
    footer: {
      // Unwrap the default export so window.ResultFlowAnalytics is the SDK instance
      js: 'ResultFlowAnalytics = ResultFlowAnalytics.default;',
    },
  },
]);
