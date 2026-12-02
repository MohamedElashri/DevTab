import assert from 'node:assert/strict'
import test from 'node:test'
import {
  getAdvisoryRequestUrl,
  normalizeAdvisoryPackages,
  parseGitHubAdvisories,
} from '../src/features/cards/api/githubAdvisories.ts'
import { DEVELOPER_FEEDS, GITHUB_ADVISORIES_SOURCE } from '../src/features/cards/config/developerFeeds.ts'

const endpoint = DEVELOPER_FEEDS[GITHUB_ADVISORIES_SOURCE].options[0].url

test('developer feeds have unique choices served over HTTPS from one origin per source', () => {
  assert.deepEqual(Object.values(DEVELOPER_FEEDS).map(({ label }) => label), [
    'Homebrew', 'GitHub Advisory Database', 'arXiv', 'Terminal Trove',
  ])
  for (const { options } of Object.values(DEVELOPER_FEEDS)) {
    const urls = options.map(({ url }) => new URL(url))
    assert.ok(urls.every((url) => url.protocol === 'https:'))
    assert.equal(new Set(urls.map(({ origin }) => origin)).size, 1)
    assert.equal(new Set(options.map(({ value }) => value)).size, options.length)
  }
  assert.equal(DEVELOPER_FEEDS['feed:terminal-trove'].options[0].url, 'https://terminaltrove.com/new.xml')
})

test('advisory request sends only selected filters and encodes scoped package names', () => {
  const packages = normalizeAdvisoryPackages(' react, @scope/pkg@1.2.3, react\n @scope/pkg@1.2.3 ')
  assert.deepEqual(packages, ['@scope/pkg@1.2.3', 'react'])
  const filtered = new URL(getAdvisoryRequestUrl(endpoint, 'npm', packages))
  assert.equal(filtered.origin, 'https://api.github.com')
  assert.equal(filtered.pathname, '/advisories')
  assert.deepEqual(Object.fromEntries(filtered.searchParams), {
    type: 'reviewed',
    is_withdrawn: 'false',
    sort: 'published',
    direction: 'desc',
    per_page: '30',
    ecosystem: 'npm',
    affects: '@scope/pkg@1.2.3,react',
  })

  const unfiltered = new URL(getAdvisoryRequestUrl(endpoint, '', normalizeAdvisoryPackages(' ,  ')))
  assert.equal(unfiltered.searchParams.has('ecosystem'), false)
  assert.equal(unfiltered.searchParams.has('affects'), false)
})

const advisory = {
  ghsa_id: 'GHSA-abcd-1234-efgh',
  summary: '  An example security advisory  ',
  published_at: '2026-10-12T08:30:00Z',
  severity: 'high',
  html_url: 'https://example.test/unexpected-link',
}

test('normalizes advisory details, deduplicates entries and ignores malformed or withdrawn entries', () => {
  const result = parseGitHubAdvisories([
    null,
    advisory,
    { ...advisory, ghsa_id: advisory.ghsa_id.toLowerCase() },
    { ...advisory, ghsa_id: 'GHSA-0000-0000-0001', withdrawn_at: '2026-10-13' },
    { ...advisory, ghsa_id: 'GHSA-0000-0000-0002', published_at: 'invalid' },
    { ...advisory, ghsa_id: 'https://example.test/not-an-id' },
    { ...advisory, ghsa_id: 'GHSA-0000-0000-0003', severity: null },
  ])

  assert.equal(result.length, 2)
  assert.deepEqual(
    { id: result[0].id, url: result[0].url, title: result[0].title, tags: result[0].tags, published: result[0].published_at },
    {
      id: 'ghsa-abcd-1234-efgh',
      url: 'https://github.com/advisories/GHSA-abcd-1234-efgh',
      title: 'An example security advisory',
      tags: ['High'],
      published: Date.parse(advisory.published_at),
    }
  )
  assert.equal(result[0].canonical_url, result[0].url)
  assert.deepEqual(result[1].tags, ['Unknown'])
})

test('distinguishes empty advisory results from malformed responses', () => {
  assert.deepEqual(parseGitHubAdvisories([]), [])
  assert.deepEqual(parseGitHubAdvisories([{ ...advisory, withdrawn_at: '2026-10-13' }]), [])
  assert.throws(() => parseGitHubAdvisories({ message: 'API error' }), /invalid advisory response/)
  assert.throws(() => parseGitHubAdvisories([{ ghsa_id: advisory.ghsa_id }]), /invalid advisory response/)
})
