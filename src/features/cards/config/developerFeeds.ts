export const GITHUB_ADVISORIES_SOURCE = 'feed:github-advisories'

type FeedOption = {
  label: string
  value: string
  url: string
}

type DeveloperFeed = {
  label: string
  link: string
  format: 'xml' | 'github-advisories'
  optionLabel?: string
  options: [FeedOption, ...FeedOption[]]
}

const advisoriesUrl = 'https://api.github.com/advisories'
const arxivOrigin = 'https://rss.arxiv.org/rss'

export const DEVELOPER_FEEDS: Record<string, DeveloperFeed> = {
  'feed:homebrew': {
    label: 'Homebrew',
    link: 'https://formulae.brew.sh/',
    format: 'xml',
    optionLabel: 'Packages',
    options: [
      { label: 'New formulae', value: 'formulae', url: 'https://formulae.brew.sh/feeds/formula-new.xml' },
      { label: 'New casks', value: 'casks', url: 'https://formulae.brew.sh/feeds/cask-new.xml' },
    ],
  },
  [GITHUB_ADVISORIES_SOURCE]: {
    label: 'GitHub Advisory Database',
    link: 'https://github.com/advisories',
    format: 'github-advisories',
    optionLabel: 'Ecosystem',
    options: [
      { label: 'All ecosystems', value: '', url: advisoriesUrl },
      { label: 'npm', value: 'npm', url: advisoriesUrl },
      { label: 'Python', value: 'pip', url: advisoriesUrl },
      { label: 'Go', value: 'go', url: advisoriesUrl },
      { label: 'Rust', value: 'rust', url: advisoriesUrl },
      { label: 'GitHub Actions', value: 'actions', url: advisoriesUrl },
      { label: 'Ruby', value: 'rubygems', url: advisoriesUrl },
      { label: 'Maven', value: 'maven', url: advisoriesUrl },
      { label: 'NuGet', value: 'nuget', url: advisoriesUrl },
      { label: 'Composer', value: 'composer', url: advisoriesUrl },
      { label: 'Erlang', value: 'erlang', url: advisoriesUrl },
      { label: 'Dart', value: 'pub', url: advisoriesUrl },
      { label: 'Swift', value: 'swift', url: advisoriesUrl },
      { label: 'Other', value: 'other', url: advisoriesUrl },
    ],
  },
  'feed:arxiv': {
    label: 'arXiv',
    link: 'https://arxiv.org/list/cs/recent',
    format: 'xml',
    optionLabel: 'Subject',
    options: [
      { label: 'Software Engineering', value: 'cs.SE', url: arxivOrigin + '/cs.SE' },
      { label: 'Programming Languages', value: 'cs.PL', url: arxivOrigin + '/cs.PL' },
      { label: 'Databases', value: 'cs.DB', url: arxivOrigin + '/cs.DB' },
      { label: 'Distributed Computing', value: 'cs.DC', url: arxivOrigin + '/cs.DC' },
      { label: 'Artificial Intelligence', value: 'cs.AI', url: arxivOrigin + '/cs.AI' },
      { label: 'Machine Learning', value: 'cs.LG', url: arxivOrigin + '/cs.LG' },
    ],
  },
  'feed:terminal-trove': {
    label: 'Terminal Trove',
    link: 'https://terminaltrove.com/new/',
    format: 'xml',
    options: [{ label: 'New tools', value: 'new', url: 'https://terminaltrove.com/new.xml' }],
  },
}
