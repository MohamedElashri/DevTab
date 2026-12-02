import { useCallback, useEffect, useId, useState } from 'react'
import { Card } from 'src/components/Elements'
import { ListPostComponent } from 'src/components/List'
import { useQuery } from 'src/lib/react-query'
import { useUserPreferences } from 'src/stores/preferences'
import { Article, CardPropsType } from 'src/types'
import { hasHostPermission, requestHostPermission } from 'src/utils/ensureExtensionPermissions'
import { extensionFetch } from 'src/utils/extensionFetch'
import { getRssArticles } from '../api/getRssFeed'
import { getAdvisoryRequestUrl, parseGitHubAdvisories } from '../api/githubAdvisories'
import { DEVELOPER_FEEDS } from '../config/developerFeeds'
import { useLazyListLoad } from '../hooks/useLazyListLoad'
import { ArticleCardItem } from './ArticleCardItem'
import { MemoizedCardSettings } from './CardSettings'

async function getGithubAdvisories(url: string) {
  const response = await extensionFetch(url, { headers: { Accept: 'application/vnd.github+json' } })
  if (!response.ok) {
    throw new Error(`Could not load GitHub advisories (HTTP ${response.status}).`)
  }
  const payload: unknown = await response.json().catch(() => undefined)
  return parseGitHubAdvisories(payload)
}

export function DeveloperFeedCard(props: CardPropsType) {
  const { meta } = props
  const source = DEVELOPER_FEEDS[meta.value]
  const settings = useUserPreferences((state) => state.cardsSettings[meta.value])
  const setCardSettings = useUserPreferences((state) => state.setCardSettings)
  const option = source.options.find(({ value }) => value === settings?.feed) ?? source.options[0]
  const permissionUrl = source.options[0].url
  const isAdvisory = source.format === 'github-advisories'
  const url = isAdvisory ? getAdvisoryRequestUrl(option.url, option.value, settings?.advisoryPackages ?? []) : option.url

  const { ref, isVisible } = useLazyListLoad()
  const choiceId = useId()
  const [permission, setPermission] = useState<boolean>()
  const [requestingPermission, setRequestingPermission] = useState(false)

  useEffect(() => {
    let active = true
    void hasHostPermission(permissionUrl).then((granted) => {
      if (active) setPermission(granted)
    })
    return () => { active = false }
  }, [permissionUrl])

  const { data, error, isLoading, refetch } = useQuery({
    queryKey: ['developer-feed', url],
    queryFn: () => isAdvisory ? getGithubAdvisories(url) : getRssArticles(url),
    enabled: isVisible && permission === true,
    staleTime: 30 * 60 * 1000,
  })

  const renderItem = useCallback((item: Article) => (
    <ArticleCardItem
      key={item.id}
      item={item}
      analyticsTag={meta.analyticsTag}
      showDiscussionStats={false}
      extraDetails={isAdvisory && <span className="rowItem">{item.tags[0]}</span>}
    />
  ), [isAdvisory, meta.analyticsTag])

  return (
    <Card
      {...props}
      ref={ref}
      titleComponent={<p className="maxTitle" title={meta.label}>{meta.label}</p>}
      settingsComponent={
        <MemoizedCardSettings
          id={meta.value}
          url={meta.link}
          showDateRangeFilter={false}
          showLanguageFilter={false}
          customStartMenuItems={source.optionLabel && (
            <li className="developerFeedChoice">
              <label htmlFor={choiceId}>{source.optionLabel}</label>
              <select
                id={choiceId}
                value={option.value}
                onChange={(event) => setCardSettings(meta.value, { sortBy: '', feed: event.target.value })}>
                {source.options.map((feed) => (
                  <option key={feed.value} value={feed.value}>{feed.label}</option>
                ))}
              </select>
            </li>
          )}
        />
      }>
      {permission === false ? (
        <div className="errorMsg developerFeedNotice">
          <p>Allow DevTab to load this feed from {new URL(permissionUrl).hostname}.</p>
          <button
            type="button"
            className="button small"
            disabled={requestingPermission}
            onClick={async () => {
              setRequestingPermission(true)
              try {
                setPermission(await requestHostPermission(permissionUrl))
              } finally {
                setRequestingPermission(false)
              }
            }}>
            Allow feed access
          </button>
        </div>
      ) : (
        <>
          {error && (
            <div className="errorMsg developerFeedNotice" role="status">
              <p>{error.message}</p>
              <button
                type="button"
                className="button small"
                onClick={async () => {
                  if (await hasHostPermission(permissionUrl)) {
                    await refetch().catch(() => {})
                  } else {
                    setPermission(false)
                  }
                }}>
                Retry
              </button>
            </div>
          )}
          {(!error || Boolean(data?.length)) && (
            <ListPostComponent
              items={data}
              isLoading={permission === undefined || isLoading}
              renderItem={renderItem}
            />
          )}
        </>
      )}
    </Card>
  )
}
