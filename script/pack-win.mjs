// Windows-compatible pack script
import builder from 'electron-builder'
import fs from 'fs-extra'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const pkg = await fs.readJson(path.resolve(__dirname, '../package.json'))

const config = {
  appId: pkg.appId,
  directories: {
    output: path.resolve(__dirname, `../release/${pkg.version}`),
  },
  files: ['main', 'preload', 'renderer'],
  extraResources: {
    from: 'resources',
    to: './',
    filter: ['**/*'],
  },
  artifactName: '${productName}-${version}-${os}-${arch}.${ext}',
  win: {
    target: [
      {
        target: 'nsis',
      },
    ],
  },
}

await builder.build({ config })
