// The Worker behind the old workers.dev address. It serves the app from
// GitHub Pages under the old address, so data saved there by the old version stays where it is.
// Deploy: Cloudflare dashboard → Workers → gymrat → Edit code → paste this file → Deploy.
// Undo: the same Worker → Deployments → roll back to the version before.
const APP = 'https://huymapbuon.github.io/gymrat'

export default {
  async fetch(request) {
    const { pathname, search } = new URL(request.url)
    // The app has no server any more. The old accounts stay in D1, untouched.
    if (pathname.startsWith('/api/')) return Response.json({ error: 'not-found' }, { status: 404 })
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response(null, { status: 405 })
    // Only what a static file needs: the old session cookie must not travel to GitHub.
    const headers = new Headers()
    for (const name of ['range', 'if-none-match', 'if-modified-since']) {
      if (request.headers.has(name)) headers.set(name, request.headers.get(name))
    }
    return fetch(APP + pathname + search, { method: request.method, headers })
  },
}
