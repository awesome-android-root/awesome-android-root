/**
 * Content negotiation for AI clients: a request whose Accept header allows
 * `text/markdown` receives the page's Markdown copy instead of HTML. Every
 * negotiated response advertises `Vary: Accept`; assets are untouched.
 */

const NOT_FOUND_BODY =
  '# Page not found\n\nThe requested page could not be found. Browse the [rooting guides](/rooting-guides/), [sitemap](/sitemap.xml), or [home page](/).\n'

/** Validators of the Markdown fallback response are not valid for this body. */
const STRIPPED_HEADERS = [
  'Content-Encoding',
  'Content-Length',
  'Content-Range',
  'ETag',
  'Last-Modified',
  'Transfer-Encoding'
]

function acceptsMarkdown(request: Request): boolean {
  return (request.headers.get('Accept') ?? '').split(',').some((mediaRange) => {
    const [mediaType = '', ...parameters] = mediaRange.trim().toLowerCase().split(';')
    if (mediaType.trim() !== 'text/markdown') return false
    const qualityParameter = parameters.find((parameter) => parameter.trim().startsWith('q='))
    const quality = qualityParameter ? Number(qualityParameter.trim().slice(2)) : 1
    return quality > 0 && quality <= 1
  })
}

/** The Markdown copy of a page URL, or null for URLs that name a file. */
function markdownPath(pathname: string): string | null {
  if (pathname === '/') return '/index.md'
  if (pathname.endsWith('/')) return `${pathname.slice(0, -1)}.md`
  if (pathname.endsWith('.html')) return `${pathname.slice(0, -5)}.md`
  return /\.[^/]+$/.test(pathname) ? null : `${pathname}.md`
}

function addAcceptVary(headers: Headers): void {
  const values = (headers.get('Vary') ?? '').split(',').map((value) => value.trim()).filter(Boolean)
  if (values.some((value) => value.toLowerCase() === 'accept' || value === '*')) return
  headers.set('Vary', [...values, 'Accept'].join(', '))
}

/** Copy a response with a Markdown content type and an Accept-aware Vary. */
function negotiable(response: Response): Headers {
  const headers = new Headers(response.headers)
  headers.set('Content-Type', 'text/markdown; charset=utf-8')
  addAcceptVary(headers)
  return headers
}

export async function onRequest(context: {
  request: Request
  env: { ASSETS: { fetch(request: Request): Promise<Response> } }
  next(): Promise<Response>
}): Promise<Response> {
  const { request } = context
  const url = new URL(request.url)
  const path = markdownPath(url.pathname)

  // Files with an extension (hashed /assets/*, images, llms.txt, *.md) have no
  // Markdown alternative, so they pass through untouched and never get
  // Vary: Accept. Only page URLs below are negotiated, and every response for
  // them varies on Accept, including redirects and 404s.
  if (!path || (request.method !== 'GET' && request.method !== 'HEAD')) return context.next()

  if (!acceptsMarkdown(request)) {
    const response = await context.next()
    const headers = new Headers(response.headers)
    addAcceptVary(headers)
    return new Response(response.body, { status: response.status, statusText: response.statusText, headers })
  }

  url.pathname = path
  const response = await context.env.ASSETS.fetch(new Request(url.href, request))
  const headers = negotiable(response)
  if (response.status !== 404) {
    return new Response(response.body, { status: response.status, statusText: response.statusText, headers })
  }
  for (const header of STRIPPED_HEADERS) headers.delete(header)
  return new Response(request.method === 'HEAD' ? null : NOT_FOUND_BODY, { status: 404, statusText: 'Not Found', headers })
}
