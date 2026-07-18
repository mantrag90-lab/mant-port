import { fallbackAnswer, systemInstruction } from './knowledge-base.js'
import { GoogleGenAI } from '@google/genai'

const requests = new Map()
const WINDOW_MS = 15 * 60 * 1000
const MAX_REQUESTS = 30
const MAX_MESSAGE_LENGTH = 1000
const MAX_HISTORY_MESSAGES = 12

export const config = { maxDuration: 30 }

function clientIp(request) {
  const forwarded = request.headers['x-forwarded-for']
  return typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : request.socket?.remoteAddress || 'unknown'
}

function rateLimited(ip) {
  const now = Date.now()
  const recent = (requests.get(ip) || []).filter((timestamp) => now - timestamp < WINDOW_MS)
  requests.set(ip, recent)
  if (recent.length >= MAX_REQUESTS) return true
  requests.set(ip, [...recent, now])
  return false
}

function cleanHistory(history) {
  if (!Array.isArray(history)) return []
  return history.slice(-MAX_HISTORY_MESSAGES).flatMap((message) => {
    if (!message || !['user', 'model'].includes(message.role) || typeof message.text !== 'string') return []
    const text = message.text.trim().slice(0, MAX_MESSAGE_LENGTH)
    return text ? [{ role: message.role, parts: [{ text }] }] : []
  })
}

function writeEvent(response, event, data) {
  response.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)
}

export default async function handler(request, response) {
  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST')
    return response.status(405).json({ error: 'Method not allowed.' })
  }

  const message = typeof request.body?.message === 'string' ? request.body.message.trim() : ''
  const ip = clientIp(request)
  if (!message || message.length > MAX_MESSAGE_LENGTH) return response.status(400).json({ error: 'Message must be between 1 and 1000 characters.' })
  if (rateLimited(ip)) return response.status(429).json({ error: 'Too many chat requests. Please try again in 15 minutes.' })

  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey || /replace_with|your_google_ai_studio_api_key/i.test(apiKey)) {
    return response.status(500).json({ error: 'The chat service is not configured. Add a valid GEMINI_API_KEY to the server environment.' })
  }

  response.status(200)
  response.setHeader('Content-Type', 'text/event-stream; charset=utf-8')
  response.setHeader('Cache-Control', 'no-cache, no-transform')
  response.setHeader('Connection', 'keep-alive')
  response.setHeader('X-Accel-Buffering', 'no')
  response.flushHeaders?.()

  try {
    const ai = new GoogleGenAI({ apiKey })
    const requestOptions = {
      model: process.env.GEMINI_MODEL || 'gemini-3.5-flash',
      contents: [...cleanHistory(request.body.history), { role: 'user', parts: [{ text: message }] }],
      config: {
        systemInstruction,
        temperature: 0,
        maxOutputTokens: 500,
      },
    }
    let fullText = ''

    if (typeof ai.models.generateContentStream === 'function') {
      const stream = await ai.models.generateContentStream(requestOptions)
      for await (const chunk of stream) {
        const text = chunk.text || ''
        if (!text) continue
        fullText += text
        writeEvent(response, 'chunk', { text })
      }
    } else {
      const result = await ai.models.generateContent(requestOptions)
      fullText = result.text || ''
      if (fullText) writeEvent(response, 'chunk', { text: fullText })
    }

    writeEvent(response, 'done', { text: fullText || fallbackAnswer })
  } catch (error) {
    console.error('Gemini SDK error:', error instanceof Error ? error.message : error)
    writeEvent(response, 'error', { message: 'The assistant is temporarily unavailable. Please try again.' })
  }
  response.end()
}
