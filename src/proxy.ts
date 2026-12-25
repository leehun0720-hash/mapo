import { NextResponse, type NextRequest } from 'next/server'

export function proxy(req: NextRequest) {
  if (process.env.NODE_ENV !== 'production') return NextResponse.next()
  const nonce = Buffer.from(crypto.randomUUID()).toString('base64')
  const csp = [
    "default-src 'self'",
    "script-src 'self' 'nonce-" + nonce + "' 'strict-dynamic'",
    "worker-src 'self'",
    "style-src 'self' 'nonce-" + nonce + "'",
    "img-src 'self' data:",
    "connect-src 'self'",
    "frame-src 'none'",
    "object-src 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "base-uri 'none'",
  ].join('; ')
  const headers = new Headers(req.headers)
  headers.set('x-mapoe-lang', req.nextUrl.pathname.match(/^\/guide\/(ja|en|zh)$/)?.[1] || 'ko')
  headers.set('Content-Security-Policy', csp)
  const response = NextResponse.next({ request: { headers } })
  response.headers.set('Content-Security-Policy', csp)
  return response
}
export const config = { matcher: ['/((?!_next/|images/|favicon.ico|sitemap.xml|robots.txt).*)'] }
