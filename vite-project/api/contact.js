import { Resend } from 'resend'

const attempts = new Map()
const WINDOW_MS = 15 * 60 * 1000
const MAX_ATTEMPTS = 5

function getClientIp(request) {
  const forwarded = request.headers['x-forwarded-for']
  return typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : request.socket?.remoteAddress || 'unknown'
}

function isRateLimited(ip) {
  const now = Date.now()
  const recent = (attempts.get(ip) || []).filter((time) => now - time < WINDOW_MS)
  if (recent.length >= MAX_ATTEMPTS) {
    attempts.set(ip, recent)
    return true
  }
  attempts.set(ip, [...recent, now])
  return false
}

export default async function handler(request, response) {
  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST')
    return response.status(405).json({ error: 'Method not allowed.' })
  }

  const { name, email, message, website } = request.body || {}
  const cleanName = typeof name === 'string' ? name.trim() : ''
  const cleanEmail = typeof email === 'string' ? email.trim() : ''
  const cleanMessage = typeof message === 'string' ? message.trim() : ''
  const ip = getClientIp(request)

  if (website) return response.status(200).json({ success: true })
  if (!cleanName || !cleanEmail || !cleanMessage) return response.status(400).json({ error: 'Name, email, and message are required.' })
  if (cleanName.length > 100 || cleanEmail.length > 254 || cleanMessage.length > 5000) return response.status(400).json({ error: 'One or more fields are too long.' })
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) return response.status(400).json({ error: 'Please provide a valid email address.' })
  if (isRateLimited(ip)) return response.status(429).json({ error: 'Too many messages. Please try again in 15 minutes.' })

  const { RESEND_API_KEY, CONTACT_EMAIL, RESEND_FROM_EMAIL } = process.env
  if (!RESEND_API_KEY || !CONTACT_EMAIL || !RESEND_FROM_EMAIL) {
    console.error('Missing contact email environment variables.')
    return response.status(500).json({ error: 'The contact service is not configured.' })
  }

  try {
    const resend = new Resend(RESEND_API_KEY)
    const date = new Intl.DateTimeFormat('en-IN', { dateStyle: 'full', timeStyle: 'medium', timeZone: 'Asia/Kolkata' }).format(new Date())
    const { error } = await resend.emails.send({
      from: RESEND_FROM_EMAIL,
      to: [CONTACT_EMAIL],
      replyTo: cleanEmail,
      subject: `New Portfolio Contact — ${cleanName}`,
      text: `New Portfolio Contact\n\nName:\n${cleanName}\n\nEmail:\n${cleanEmail}\n\nMessage:\n${cleanMessage}\n\nDate:\n${date}\n\nIP:\n${ip}\n`,
    })
    if (error) {
      console.error('Resend delivery error:', error)
      return response.status(502).json({ error: 'Unable to deliver your message right now.' })
    }
    return response.status(200).json({ success: true })
  } catch (error) {
    console.error('Contact endpoint error:', error)
    return response.status(500).json({ error: 'Unable to deliver your message right now.' })
  }
}
