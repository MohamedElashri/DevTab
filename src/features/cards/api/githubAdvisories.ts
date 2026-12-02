import type { Article } from 'src/types'

const severityLabels = new Map([
  ['critical', 'Critical'],
  ['high', 'High'],
  ['medium', 'Medium'],
  ['low', 'Low'],
  ['unknown', 'Unknown'],
])

export function normalizeAdvisoryPackages(input: string): string[] {
  return [...new Set(input.split(/[\s,]+/).filter(Boolean))].sort()
}

export function getAdvisoryRequestUrl(endpoint: string, ecosystem: string, packages: string[]): string {
  const url = new URL(endpoint)
  url.search = new URLSearchParams({
    type: 'reviewed',
    is_withdrawn: 'false',
    sort: 'published',
    direction: 'desc',
    per_page: '30',
  }).toString()
  if (ecosystem) url.searchParams.set('ecosystem', ecosystem)
  if (packages.length) url.searchParams.set('affects', packages.join(','))
  return url.href
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

export function parseGitHubAdvisories(payload: unknown): Article[] {
  if (!Array.isArray(payload)) {
    throw new Error('GitHub returned an invalid advisory response.')
  }

  const articles: Article[] = []
  const seen = new Set<string>()
  for (const entry of payload) {
    if (!isRecord(entry) || entry.withdrawn_at) continue
    const { ghsa_id, summary, published_at, severity } = entry
    if (typeof ghsa_id !== 'string' || !/^GHSA(?:-[a-z0-9]{4}){3}$/i.test(ghsa_id)) continue
    if (typeof summary !== 'string' || !summary.trim() || typeof published_at !== 'string') continue
    const timestamp = Date.parse(published_at)
    if (!Number.isFinite(timestamp)) continue

    const id = ghsa_id.toLowerCase()
    if (seen.has(id)) continue
    seen.add(id)

    const url = 'https://github.com/advisories/' + ghsa_id
    articles.push({
      id,
      url,
      title: summary.trim(),
      tags: [typeof severity === 'string' ? severityLabels.get(severity.toLowerCase()) ?? 'Unknown' : 'Unknown'],
      comments_count: 0,
      points_count: 0,
      image_url: '',
      published_at: timestamp,
      source: 'github.com',
      canonical_url: url,
    })
  }

  if (!articles.length && payload.some((entry) => !isRecord(entry) || !entry.withdrawn_at)) {
    throw new Error('GitHub returned an invalid advisory response.')
  }
  return articles
}
