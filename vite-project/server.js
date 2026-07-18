import express from 'express'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import chatHandler from './api/chat.js'
import contactHandler from './api/contact.js'

const app = express()
const port = process.env.PORT || 3001
const currentDirectory = path.dirname(fileURLToPath(import.meta.url))

app.set('trust proxy', 1)
app.use(express.json({ limit: '16kb' }))
app.post('/api/chat', chatHandler)
app.post('/api/contact', contactHandler)
app.use(express.static(path.join(currentDirectory, 'dist')))
app.get('/{*path}', (request, response) => response.sendFile(path.join(currentDirectory, 'dist', 'index.html')))

app.listen(port, () => console.log(`Portfolio server listening on port ${port}`))
