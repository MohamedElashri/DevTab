import { AiOutlineCode, BsFillShieldLockFill, FaMicrochip, FaReddit, RiFileDownloadFill } from 'src/components/Elements/Icons'
import { SiGithub, SiProducthunt, SiYcombinator } from 'src/components/Elements/Icons'
import LobstersIcon from 'src/assets/icon_lobsters.png'
import { DEVELOPER_FEEDS, GITHUB_ADVISORIES_SOURCE } from 'src/features/cards/config/developerFeeds'
import { SupportedCardType } from 'src/types'
import { lazyImport } from 'src/utils/lazyImport'
const { GithubCard } = lazyImport(() => import('src/features/cards'), 'GithubCard')
const { HackernewsCard } = lazyImport(() => import('src/features/cards'), 'HackernewsCard')
const { LobstersCard } = lazyImport(() => import('src/features/cards'), 'LobstersCard')
const { ProductHuntCard } = lazyImport(() => import('src/features/cards'), 'ProductHuntCard')
const { RedditCard } = lazyImport(() => import('src/features/cards'), 'RedditCard')
const { DeveloperFeedCard } = lazyImport(() => import('src/features/cards'), 'DeveloperFeedCard')

const developerFeedIcons: Record<string, React.ReactNode> = {
  'feed:homebrew': <RiFileDownloadFill />,
  [GITHUB_ADVISORIES_SOURCE]: <BsFillShieldLockFill />,
  'feed:arxiv': <FaMicrochip />,
  'feed:terminal-trove': <AiOutlineCode />,
}

export const SUPPORTED_CARDS: SupportedCardType[] = [
  {
    value: 'github',
    analyticsTag: 'github',
    label: 'Github repositories',
    component: GithubCard,
    icon: <SiGithub className="blockHeaderWhite" />,
    link: 'https://github.com/',
    type: 'supported',
  },
  {
    value: 'hackernews',
    icon: <SiYcombinator color="#FB6720" />,
    analyticsTag: 'hackernews',
    label: 'Hackernews',
    component: HackernewsCard,
    link: 'https://news.ycombinator.com/',
    type: 'supported',
  },
  {
    value: 'reddit',
    icon: <FaReddit color="#FF4500" />,
    analyticsTag: 'reddit',
    label: 'Reddit',
    component: RedditCard,
    link: 'https://reddit.com/',
    type: 'supported',
  },
  {
    value: 'producthunt',
    icon: <SiProducthunt color="#D65736" />,
    analyticsTag: 'producthunt',
    label: 'Product Hunt',
    component: ProductHuntCard,
    link: 'https://producthunt.com/',
    type: 'supported',
  },
  {
    value: 'lobsters',
    icon: <img alt="lobsters" src={LobstersIcon} />,
    analyticsTag: 'lobsters',
    label: 'Lobsters',
    component: LobstersCard,
    link: 'https://lobste.rs/',
    type: 'supported',
  },
  ...Object.entries(DEVELOPER_FEEDS).map(([value, { label, link }]): SupportedCardType => ({
    value,
    analyticsTag: value,
    label,
    link,
    type: 'supported',
    component: DeveloperFeedCard,
    icon: developerFeedIcons[value],
  })),
]
