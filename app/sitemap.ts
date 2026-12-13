import { MetadataRoute } from 'next'
import { ALL_DOC_PAGES } from '@/lib/docs-nav'
import { SITE_URL, STATIC_PAGES } from '@/lib/site'

export const dynamic = 'force-static'

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date()

  const staticPages: MetadataRoute.Sitemap = STATIC_PAGES.map((page) => ({
    url: `${SITE_URL}${page.path}`,
    lastModified,
    changeFrequency: page.changeFrequency,
    priority: page.priority,
  }))

  const docPages: MetadataRoute.Sitemap = ALL_DOC_PAGES.map((doc) => ({
    url: `${SITE_URL}/docs/${doc.slug}`,
    lastModified,
    changeFrequency: 'weekly',
    priority: 0.8,
  }))

  return [...staticPages, ...docPages]
}
