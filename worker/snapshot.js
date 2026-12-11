/* The Worker for the snapshot of the Laravel site (site/, written by tools/snapshot.mjs).
   Every address is a file in site/, except POST /api/send, which emails a quote, service request or job application
   through Resend (send.js, the same request the Laravel site sends). The prototype's own Worker (index.js: job
   openings from the admin page, the generated sitemap) is kept for when the prototype itself is served again. */
import { send } from './send.js'

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url)
    if (pathname === '/api/send') return send(request, env)
    if (pathname.startsWith('/api/')) return new Response('Not found', { status: 404 })
    return env.ASSETS.fetch(request)
  },
}
