import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const baseDir = path.resolve(__dirname, '..')

/**
 * Vite dev middleware that keeps Storefront (2nd/) and Admin Panel (2nd/admin/)
 * synchronized in real time via a shared local JSON DB, SSE push events,
 * uploaded product image hosting, and live dev-port registry.
 */
export function storeSyncPlugin(role) {
  const dbPath = path.join(baseDir, '.store-db.json')
  const portsPath = path.join(baseDir, '.dev-ports.json')
  const uploadsDir = path.join(baseDir, '.uploads')

  const readJson = (filePath, fallback) => {
    try {
      if (!fs.existsSync(filePath)) return fallback
      return JSON.parse(fs.readFileSync(filePath, 'utf8'))
    } catch {
      return fallback
    }
  }

  const writeJson = (filePath, data) => {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8')
  }

  const sseClients = new Set()
  const broadcastStore = (payload) => {
    const msg = `data: ${JSON.stringify(payload)}\n\n`
    for (const res of sseClients) {
      try {
        res.write(msg)
      } catch {
        sseClients.delete(res)
      }
    }
  }

  return {
    name: `autozpro-store-sync-${role}`,
    config() {
      return {
        server: {
          fs: {
            allow: [baseDir],
          },
        },
      }
    },
    configureServer(server) {
      let currentPort = role === 'admin' ? 5174 : 5173
      let watcher = null

      server.httpServer?.once('listening', () => {
        const addr = server.httpServer?.address()
        currentPort = typeof addr === 'object' && addr ? addr.port : currentPort
        const ports = readJson(portsPath, {})
        ports[role] = `http://localhost:${currentPort}`
        writeJson(portsPath, ports)
      })

      server.httpServer?.once('close', () => {
        if (watcher) {
          watcher.close()
          watcher = null
        }
        try {
          const ports = readJson(portsPath, {})
          if (ports[role] === `http://localhost:${currentPort}`) {
            delete ports[role]
            writeJson(portsPath, ports)
          }
        } catch {
          // Ignore cleanup errors
        }
      })

      // Watch shared .store-db.json so changes written by sibling Vite server push immediately
      let lastBroadcastTs = 0
      try {
        watcher = fs.watch(baseDir, (_eventType, filename) => {
          if (filename !== '.store-db.json') return
          const latest = readJson(dbPath, null)
          if (latest && typeof latest.updatedAt === 'number' && latest.updatedAt > lastBroadcastTs) {
            lastBroadcastTs = latest.updatedAt
            broadcastStore({ ok: true, data: latest })
          }
        })
      } catch {
        // Fallback to client interval sync if fs.watch unsupported
      }

      // Real-time Server-Sent Events stream
      server.middlewares.use('/__api/events', (req, res) => {
        res.writeHead(200, {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache, no-transform',
          Connection: 'keep-alive',
        })
        const initial = readJson(dbPath, null)
        if (initial) {
          res.write(`data: ${JSON.stringify({ ok: true, data: initial })}\n\n`)
        } else {
          res.write(': connected\n\n')
        }
        sseClients.add(res)
        req.on('close', () => {
          sseClients.delete(res)
        })
      })

      // Shared store state GET / POST
      server.middlewares.use('/__api/store', (req, res) => {
        res.setHeader('Content-Type', 'application/json')
        if (req.method === 'GET') {
          const data = readJson(dbPath, null)
          res.statusCode = 200
          res.end(JSON.stringify({ ok: true, data }))
          return
        }
        if (req.method === 'POST') {
          let body = ''
          req.on('data', (chunk) => {
            body += chunk
          })
          req.on('end', () => {
            try {
              const parsed = JSON.parse(body || '{}')
              const existing = readJson(dbPath, null)
              if (
                existing &&
                typeof existing.updatedAt === 'number' &&
                typeof parsed.updatedAt === 'number' &&
                parsed.updatedAt < existing.updatedAt
              ) {
                res.statusCode = 200
                res.end(JSON.stringify({ ok: true, data: existing, stale: true }))
                return
              }
              if (typeof parsed.updatedAt === 'number') {
                lastBroadcastTs = Math.max(lastBroadcastTs, parsed.updatedAt)
              }
              writeJson(dbPath, parsed)
              broadcastStore({ ok: true, data: parsed })
              res.statusCode = 200
              res.end(JSON.stringify({ ok: true, data: parsed }))
            } catch {
              res.statusCode = 400
              res.end(JSON.stringify({ ok: false }))
            }
          })
          return
        }
        res.statusCode = 405
        res.end(JSON.stringify({ ok: false }))
      })

      // Upload product image locally so both Storefront and Admin serve it at /__uploads/<file>
      server.middlewares.use('/__api/upload', (req, res) => {
        res.setHeader('Content-Type', 'application/json')
        if (req.method !== 'POST') {
          res.statusCode = 405
          res.end(JSON.stringify({ ok: false }))
          return
        }
        let body = ''
        req.on('data', (chunk) => {
          body += chunk
          if (body.length > 8 * 1024 * 1024) {
            res.statusCode = 413
            res.end(JSON.stringify({ ok: false, error: 'Image too large' }))
            req.destroy()
          }
        })
        req.on('end', () => {
          try {
            const { dataUrl, filename } = JSON.parse(body || '{}')
            const match = typeof dataUrl === 'string' && dataUrl.match(/^data:image\/(png|jpe?g|webp|gif);base64,(.+)$/i)
            if (!match) {
              res.statusCode = 400
              res.end(JSON.stringify({ ok: false, error: 'Invalid image data' }))
              return
            }
            const ext = match[1].toLowerCase() === 'jpeg' ? 'jpg' : match[1].toLowerCase()
            const safeBase = String(filename || 'product')
              .replace(/\.[^.]+$/, '')
              .replace(/[^a-zA-Z0-9_-]+/g, '-')
              .slice(0, 36)
            const outName = `${Date.now()}-${safeBase || 'img'}.${ext}`
            if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true })
            fs.writeFileSync(path.join(uploadsDir, outName), Buffer.from(match[2], 'base64'))
            res.statusCode = 200
            res.end(JSON.stringify({ ok: true, url: `/__uploads/${outName}` }))
          } catch {
            res.statusCode = 400
            res.end(JSON.stringify({ ok: false }))
          }
        })
      })

      // Serve uploaded images cleanly across both servers
      server.middlewares.use('/__uploads', (req, res, next) => {
        const rel = decodeURIComponent((req.url || '').split('?')[0]).replace(/^\/+/, '')
        if (!rel || rel.includes('..')) {
          next()
          return
        }
        const primaryPath = path.join(uploadsDir, rel)
        const publicFallbackPath = path.join(baseDir, 'public', '__uploads', rel)
        const filePath = fs.existsSync(primaryPath)
          ? primaryPath
          : fs.existsSync(publicFallbackPath)
            ? publicFallbackPath
            : null
        if (!filePath) {
          res.statusCode = 404
          res.end('Not found')
          return
        }
        const ext = path.extname(filePath).toLowerCase()
        const mime =
          ext === '.png'
            ? 'image/png'
            : ext === '.webp'
              ? 'image/webp'
              : ext === '.gif'
                ? 'image/gif'
                : 'image/jpeg'
        res.setHeader('Content-Type', mime)
        res.setHeader('Cache-Control', 'public, max-age=31536000')
        fs.createReadStream(filePath).pipe(res)
      })

      server.middlewares.use('/__api/ports', (_req, res) => {
        res.setHeader('Content-Type', 'application/json')
        const ports = readJson(portsPath, {})
        res.statusCode = 200
        res.end(JSON.stringify(ports))
      })
    },
  }
}
