import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin'
import vue from '@vitejs/plugin-vue'
import { playwright } from '@vitest/browser-playwright'
import dts from 'vite-plugin-dts'
import { defineConfig } from 'vitest/config'

const __dirname = dirname(fileURLToPath(import.meta.url))
// The installed Chrome, so tests need no browser download. Vitest names the instances, so each project gets its own
function chrome() {
  return {
    enabled: true,
    headless: true,
    screenshotFailures: false,
    provider: playwright({
      launchOptions: { channel: 'chrome' }
    }),
    instances: [
      { browser: 'chromium' as const }
    ]
  }
}

export default defineConfig({
  plugins: [
    vue(),
    dts({
      insertTypesEntry: true,
      include: ['src/**/*.ts', 'src/**/*.vue'],
      exclude: ['src/**/*.test.ts', 'src/**/*.spec.ts', 'src/**/*.stories.ts']
    })
  ],
  build: {
    lib: {
      entry: {
        'index': resolve(__dirname, 'src/index.ts'),
        'nuxt': resolve(__dirname, 'src/nuxt.ts'),
        'locales/en': resolve(__dirname, 'src/locales/en.ts'),
        'locales/es': resolve(__dirname, 'src/locales/es.ts')
      },
      name: 'ColorffyUI',
      formats: ['es', 'cjs']
    },
    sourcemap: true,
    rollupOptions: {
      external: [
        'vue',
        'floating-vue',
        '@vueuse/core',
        '@vueuse/components',
        '@colorffy/css',
        '@nuxt/kit',
        '@nuxt/schema'
      ],
      output: {
        exports: 'named',
        globals: {
          vue: 'Vue'
        },
        sourcemapExcludeSources: true
      }
    }
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src')
    }
  },
  test: {
    projects: [
      {
        extends: true,
        optimizeDeps: {
          include: ['vue/server-renderer']
        },
        test: {
          name: 'unit',
          include: ['tests/**/*.test.ts'],
          browser: chrome(),
          setupFiles: ['tests/setup.ts']
        }
      },
      {
        extends: true,
        plugins: [
          storybookTest({
            configDir: resolve(__dirname, '.storybook')
          })
        ],
        test: {
          name: 'storybook',
          browser: chrome()
        }
      }
    ]
  }
})
