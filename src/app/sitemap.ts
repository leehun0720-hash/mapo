import type { MetadataRoute } from 'next'
import { base, publicPages } from '../site'
import { data } from '../model'

import { published } from '../server/store'
export const dynamic = 'force-dynamic'
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = (await published()).filter((e) => e.kind === 'post').map((e) => '/posts/' + e.id)
  return [...publicPages, ...posts, ...data.members.map((m) => '/member/' + m.id)].map((p) => ({
    url: base + p,
  }))
}
