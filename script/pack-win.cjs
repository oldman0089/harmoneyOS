// Windows-compatible pack script (CommonJS)
const builder = require('electron-builder')
const fs = require('fs-extra')
const path = require('path')

const pkg = require('../package.json')
const distDir = path.resolve(__dirname, '../dist')

// Setup dist for packaging: create minimal package.json
const distPkg = {
  name: pkg.name,
  productName: pkg.productName,
  version: pkg.version,
  main: 'main/index.js',
  dependencies: {},
}
fs.writeJsonSync(path.join(distDir, 'package.json'), distPkg, { spaces: 2 })

const config = {
  appId: pkg.appId,
  directories: {
    app: distDir,
    output: path.resolve(__dirname, `../release/${pkg.version}`),
  },
  files: ['**/*'],
  extraResources: {
    from: path.resolve(__dirname, '../resources'),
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

builder.build({ config })
  .then(() => console.log('Build complete!'))
  .catch(err => { console.error(err); process.exit(1) })
