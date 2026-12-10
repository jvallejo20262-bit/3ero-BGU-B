/**
 * Contact form submission.
 *
 * No backend exists yet, so nothing is ever faked as "sent". Set
 * VITE_CONTACT_ENDPOINT (see .env.example) to a URL that accepts a JSON POST —
 * e.g. your own API route, a serverless function, Formspree, Resend, etc.
 * Until then the form reports clearly that the service is not connected.
 */
export type ContactPayload = {
  name: string
  company: string
  email: string
  phone: string
  interest: string
  message: string
}

export type SubmitResult =
  | { ok: true }
  | { ok: false; reason: 'not-configured' | 'network' | 'server'; message: string }

const ENDPOINT = (import.meta.env.VITE_CONTACT_ENDPOINT as string | undefined)?.trim()

export const isContactConfigured = Boolean(ENDPOINT)

export async function submitContact(payload: ContactPayload): Promise<SubmitResult> {
  if (!ENDPOINT) {
    return {
      ok: false,
      reason: 'not-configured',
      message:
        'Our contact service is not connected yet, so this message was not sent. Your details are still in the form.',
    }
  }
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 15000)
  try {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ ...payload, source: 'nexora.com', submittedAt: new Date().toISOString() }),
      signal: controller.signal,
    })
    if (!res.ok) {
      return { ok: false, reason: 'server', message: 'The server could not process your message. Please try again.' }
    }
    return { ok: true }
  } catch {
    return {
      ok: false,
      reason: 'network',
      message: 'We could not reach the server. Check your connection and try again.',
    }
  } finally {
    clearTimeout(timer)
  }
}
