import { defineConfig } from 'vitest/config'
import solidPlugin from '@solidjs/vite-plugin'

export default defineConfig(({ mode }) => {
  // to test in server environment, run with "--mode ssr" or "--mode test:ssr" flag
  // loads only server.test.ts file
  const testSSR = mode === 'test:ssr' || mode === 'ssr'

  return {
    plugins: [
      solidPlugin(),
    ],
    test: {
      watch: false,
      isolate: !testSSR,
      environment: testSSR ? 'node' : 'jsdom',
      transformMode: { web: [/\.[jt]sx$/] },
      ...(testSSR
        ? {
            include: ['test/**/server.test.{ts,tsx}'],
          }
        : {
            include: ['test/**/*.test.{ts,tsx}'],
            exclude: ['test/**/server.test.{ts,tsx}'],
          }),
    },
    resolve: {
      conditions: testSSR ? ['node'] : ['browser', 'development'],
    },
  }
})
