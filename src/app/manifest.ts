import type { MetadataRoute } from 'next'
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: '마포구의회 개편 시안 2',
    short_name: '마포 의안 알림',
    lang: 'ko',
    start_url: '/assembly/alerts',
    scope: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#183968',
    icons: [192, 512].map((size) => ({
      src: '/images/common/app-' + size + '.png',
      sizes: size + 'x' + size,
      type: 'image/png',
    })),
  }
}
