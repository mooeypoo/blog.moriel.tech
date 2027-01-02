import { YOUTUBE_CHANNEL_URL } from './youtube.mjs'

export const SITE_URL = 'https://blog.moriel.tech'
export const AUTHOR = 'Moriel Schottlender'
export const SITE_TITLE = 'Moriel Writes Tech'
export const SITE_DESCRIPTION = 'A blog about human-centered software development, experiences, thoughts, and learnings.'
export const SPEAKING_URL = 'https://moriel.tech/speaking'
export const ABOUT_URL = 'https://moriel.tech/about'
export const DEFAULT_SOCIAL_IMAGE = `${SITE_URL}/moriel-320px.jpg`

export function toAbsoluteUrl(pathOrUrl?: string) {
  if (!pathOrUrl) return undefined
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl
  return pathOrUrl.startsWith('/') ? `${SITE_URL}${pathOrUrl}` : `${SITE_URL}/${pathOrUrl}`
}

export function resolveSocialImage(pathOrUrl?: string) {
  return toAbsoluteUrl(pathOrUrl) || DEFAULT_SOCIAL_IMAGE
}

export interface SEOMeta {
  title: string
  description: string
  canonical: string
  ogType?: string
  ogImage?: string
  twitterCard?: string
}

export function generateSEOMeta(meta: SEOMeta): SEOMeta & { titleTemplate: string } {
  return {
    ...meta,
    titleTemplate: `${meta.title} - blog.moriel.tech`,
    ogType: meta.ogType || 'website',
    ogImage: resolveSocialImage(meta.ogImage),
    twitterCard: meta.twitterCard || 'summary',
  }
}

/** The same person, with the same @id, as in moriel.tech's structured data (composables/useWork.ts there). */
const PERSON = {
  '@type': 'Person',
  '@id': 'https://moriel.tech/#moriel',
  name: AUTHOR,
  url: 'https://moriel.tech/',
  jobTitle: 'Principal Software Engineer',
  worksFor: { '@type': 'Organization', name: 'Wikimedia Foundation' },
  sameAs: [YOUTUBE_CHANNEL_URL],
}

export interface BlogPostingSchema {
  '@context': string
  '@type': string
  headline: string
  description: string
  image?: string
  datePublished: string
  dateModified: string
  author: typeof PERSON
  publisher: { '@id': string }
  mainEntityOfPage: {
    '@type': string
    '@id': string
  }
  keywords?: string
  video?: {
    '@type': 'VideoObject'
    name: string
    description: string
    thumbnailUrl: string
    embedUrl: string
    url: string
  }
}

export function generateBlogPostingSchema(params: {
  title: string
  description: string
  url: string
  datePublished: Date
  dateModified?: Date
  image?: string
  tags?: string[]
  video?: { name: string; thumbnailUrl: string; embedUrl: string; url: string }
}): BlogPostingSchema {
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: params.title,
    description: params.description,
    image: resolveSocialImage(params.image),
    datePublished: params.datePublished.toISOString(),
    dateModified: (params.dateModified || params.datePublished).toISOString(),
    author: PERSON,
    publisher: { '@id': PERSON['@id'] },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': params.url,
    },
    keywords: params.tags?.join(', '),
    // No uploadDate: it isn't known without the YouTube API, and Google requires it only for video rich results.
    video: params.video && { '@type': 'VideoObject', description: params.description, ...params.video },
  }
}
