import { defineConfig } from 'vite'
import path from 'path'
import { fileURLToPath } from 'url'
import { createRequire } from 'module'

const nodeModuleVersion = Number(process.versions.modules || 0)
const dirname = path.dirname(fileURLToPath(import.meta.url))

if (process.env.UNI_HBUILDERX_PLUGINS && nodeModuleVersion >= 127) {
  const require = createRequire(import.meta.url)
  const Module = require('module')
  const originalLoad = Module._load
  Module._load = function patchedLoad(request, parent, isMain) {
    if (request.includes('uni_helpers/lib/bytenode')) {
      return {}
    }
    return originalLoad.call(this, request, parent, isMain)
  }

  process.env.UNI_HELPERS_DIR = path.resolve(dirname, 'build/uni-helpers-shim.cjs')
}

process.env.UNI_CLOUD_PROVIDER = JSON.stringify([
  {
    provider: 'aliyun',
    name: 'which-bar',
    id: 'mp-76152773-8f53-4594-8e49-5a54bd3828de',
    spaceName: 'which-bar',
    spaceId: 'mp-76152773-8f53-4594-8e49-5a54bd3828de',
    clientSecret: process.env.UNICLOUD_CLIENT_SECRET || ''
  }
])

export default defineConfig(async () => {
  const mod = await import('@dcloudio/vite-plugin-uni')
  const uni = mod.default?.default || mod.default || mod

  return {
    plugins: [uni()]
  }
})
