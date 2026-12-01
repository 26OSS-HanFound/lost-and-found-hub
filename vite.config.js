import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import shareDraft from './api/share-draft.js'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react(), {
    name: 'local-share-draft',
    configureServer(server) {
      const env = loadEnv(mode, process.cwd(), 'GEMINI_')
      Object.assign(process.env, env)
      server.middlewares.use('/api/share-draft', async (req, res) => {
        res.status = code => { res.statusCode = code; return res }
        res.json = value => {
          res.setHeader('Content-Type', 'application/json; charset=utf-8')
          res.end(JSON.stringify(value))
        }
        if (req.method === 'POST') {
          try {
            const chunks = []
            let size = 0
            for await (const chunk of req) {
              size += chunk.length
              if (size > 32768) return res.status(413).end()
              chunks.push(chunk)
            }
            req.body = JSON.parse(Buffer.concat(chunks).toString())
          } catch {
            return res.status(400).json({ error: 'Invalid JSON' })
          }
        }
        return shareDraft(req, res)
      })
    },
  }],
  server: {
    port: 3000,
    open: true
  }
}))
