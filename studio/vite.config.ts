import fs from 'node:fs'
import path from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

function unityAutoSyncPlugin(): Plugin {
  return {
    name: 'gameforge-unity-auto-sync',
    configureServer(server) {
      server.middlewares.use('/api/sync-unity', (req, res, next) => {
        if (req.method !== 'POST') {
          next()
          return
        }

        let body = ''
        req.on('data', (chunk) => {
          body += chunk
        })
        req.on('end', () => {
          res.setHeader('Content-Type', 'application/json')
          try {
            const payload = JSON.parse(body) as {
              unityProjectPath?: string
              gameforgeDataJson?: string
            }

            if (!payload.gameforgeDataJson) {
              res.statusCode = 400
              res.end(JSON.stringify({ ok: false, error: 'Missing gameforgeDataJson payload.' }))
              return
            }

            // Validate JSON before writing
            JSON.parse(payload.gameforgeDataJson)

            const syncedPaths: string[] = []
            const packageDataDir = path.resolve(process.cwd(), '../unity-package/Data')
            fs.mkdirSync(packageDataDir, { recursive: true })
            const packageDataFile = path.join(packageDataDir, 'gameforge-data.json')
            fs.writeFileSync(packageDataFile, payload.gameforgeDataJson, 'utf-8')
            syncedPaths.push(packageDataFile)

            const unityRoot = payload.unityProjectPath?.trim()
            if (unityRoot) {
              const assetsDir = path.join(unityRoot, 'Assets')
              if (!fs.existsSync(assetsDir)) {
                res.statusCode = 400
                res.end(
                  JSON.stringify({
                    ok: false,
                    error: `Unity Assets folder not found at: ${assetsDir}`,
                  })
                )
                return
              }
              const unityDataDir = path.join(assetsDir, 'GameForge', 'Data')
              fs.mkdirSync(unityDataDir, { recursive: true })
              const unityDataFile = path.join(unityDataDir, 'gameforge-data.json')
              fs.writeFileSync(unityDataFile, payload.gameforgeDataJson, 'utf-8')
              syncedPaths.push(unityDataFile)
            }

            res.statusCode = 200
            res.end(
              JSON.stringify({
                ok: true,
                syncedPaths,
                timestamp: new Date().toISOString(),
              })
            )
          } catch (err) {
            res.statusCode = 500
            res.end(
              JSON.stringify({
                ok: false,
                error: err instanceof Error ? err.message : 'Unknown sync error',
              })
            )
          }
        })
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), unityAutoSyncPlugin()],
  server: {
    fs: {
      allow: ['..'],
    },
  },
})
