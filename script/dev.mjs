import * as esbuild from 'esbuild'
import { builtinModules } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import fs from 'node:fs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const external = [
  'electron',
  ...builtinModules,
  ...builtinModules.map((m) => `node:${m}`),
]

const alias = {
  common: path.resolve(__dirname, '../src/common'),
  share: path.resolve(__dirname, '../src/share'),
}

const cjsPlugin = {
  name: 'cjs-compat',
  setup(build) {
    build.onLoad({ filter: /\.ts$/ }, (args) => {
      let code = fs.readFileSync(args.path, 'utf8')
      // Replace fileURLToPath(import.meta.url) with __filename for CJS
      code = code.replace(
        /fileURLToPath\(import\.meta\.url\)/g,
        '__filename'
      )
      return { contents: code, loader: 'ts' }
    })
  },
}

const sharedOptions = {
  bundle: true,
  platform: 'node',
  format: 'cjs',
  sourcemap: true,
  external,
  alias,
  define: {
    'import.meta.env.MODE': JSON.stringify('development'),
  },
  plugins: [cjsPlugin],
  logLevel: 'info',
}

async function buildMain() {
  console.log('[dev:main] start...')
  const start = Date.now()
  const ctx = await esbuild.context({
    ...sharedOptions,
    entryPoints: ['src/main/index.ts'],
    outfile: 'dist/main/index.js',
  })
  await ctx.watch()
  console.log(`[dev:main] ready in ${Date.now() - start}ms`)
  return ctx
}

async function buildPreload() {
  console.log('[dev:preload] start...')
  const start = Date.now()
  const ctx = await esbuild.context({
    ...sharedOptions,
    entryPoints: ['src/preload/index.ts'],
    outfile: 'dist/preload/index.js',
  })
  await ctx.watch()
  console.log(`[dev:preload] ready in ${Date.now() - start}ms`)
  return ctx
}

const ctxs = await Promise.all([buildMain(), buildPreload()])

process.on('SIGINT', () => {
  ctxs.forEach((ctx) => ctx.dispose())
  process.exit(0)
})

// Keep running
await new Promise(() => {})
