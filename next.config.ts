import type { NextConfig } from 'next'

const config: NextConfig = {
  devIndicators: false,
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: '/mapoe-push.js',
        headers: [
          { key: 'Cache-Control', value: 'no-store' },
          { key: 'Service-Worker-Allowed', value: '/assembly/' },
        ],
      },
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
          },
          { key: 'Strict-Transport-Security', value: 'max-age=31536000' },
        ],
      },
    ]
  },
  async redirects() {
    return [
      ...['contact', 'cost', 'permission', 'foreign', 'inspection'].map((item) => ({
        source: '/news/' + item,
        destination: '/info/' + item,
        permanent: false,
      })),
      ...['late', 'session', 'year', 'committee'].map((item) => ({
        source: '/assembly/' + item,
        destination: '/assembly/details',
        permanent: false,
      })),
      { source: '/open/watch', destination: '/open/tour', permanent: false },
      { source: '/member/active2', destination: '/member/active?mode=district', permanent: false },
      { source: '/member/active3', destination: '/member/active?mode=committee', permanent: false },
      { source: '/member/active4', destination: '/member/active?mode=party', permanent: false },
    ]
  },
}
export default config
