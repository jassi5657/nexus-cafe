import { useEffect } from 'react'

export const SITE_NAME = 'NEXUS Gaming Cafe'
export const SITE_URL = 'https://nexuscafe.online'

function setMetaTag(attr, value, content) {
  let tag = document.head.querySelector(`meta[${attr}="${value}"]`)
  if (!tag) {
    tag = document.createElement('meta')
    tag.setAttribute(attr, value)
    document.head.appendChild(tag)
  }
  tag.setAttribute('content', content)
}

function setCanonical(href) {
  let tag = document.head.querySelector('link[rel="canonical"]')
  if (!tag) {
    tag = document.createElement('link')
    tag.setAttribute('rel', 'canonical')
    document.head.appendChild(tag)
  }
  tag.setAttribute('href', href)
}

// Updates document.title, meta description/robots, canonical link and Open
// Graph/Twitter tags per route. This is a client-rendered SPA (no SSR), so
// these have to be set imperatively on navigation rather than per-request.
export function useSeo({ title, description, path = '/', noindex = false }) {
  useEffect(() => {
    const fullTitle = title ? `${title} | ${SITE_NAME}` : `${SITE_NAME} | Banga's First Gaming Cafe`
    const url = `${SITE_URL}${path}`

    document.title = fullTitle
    if (description) {
      setMetaTag('name', 'description', description)
      setMetaTag('property', 'og:description', description)
      setMetaTag('name', 'twitter:description', description)
    }
    setMetaTag('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow')
    setMetaTag('property', 'og:title', fullTitle)
    setMetaTag('property', 'og:url', url)
    setMetaTag('name', 'twitter:title', fullTitle)
    setCanonical(url)
  }, [title, description, path, noindex])
}
