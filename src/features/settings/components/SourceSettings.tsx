import { useMemo, useState } from 'react'
import { BsRssFill } from 'src/components/Elements/Icons'
import { ChipsSet, ConfirmModal } from 'src/components/Elements'
import { SettingsContentLayout } from 'src/components/Layout/SettingsContentLayout/SettingsContentLayout'
import { SUPPORTED_CARDS } from 'src/config/supportedCards'
import { DEFAULT_REDDIT_POST_LIMIT, normalizeRedditPostLimit, REDDIT_POST_LIMITS } from 'src/features/cards/api/redditFeed'
import { RedlistenKeyForm } from 'src/features/cards/components/redditCard/RedlistenKeyForm'
import { GITHUB_ADVISORIES_SOURCE } from 'src/features/cards/config/developerFeeds'
import { useUserPreferences } from 'src/stores/preferences'
import { Option } from 'src/types'
import { AdvisoryPackageSettings } from './AdvisoryPackageSettings'
import { RssSetting } from './RssSetting'

export const SourceSettings = () => {
  const { cards, setCards, userCustomCards, setUserCustomCards, redditPostLimit, setRedditPostLimit } = useUserPreferences()
  const [confirmDelete, setConfirmDelete] = useState<{
    showModal: boolean
    option?: Option
  }>({
    showModal: false,
    option: undefined,
  })

  const mergedSources = useMemo(() => {
    return [
      ...SUPPORTED_CARDS.map((source) => {
        return {
          label: source.label,
          value: source.value,
          icon: source.icon,
        }
      }),
      ...userCustomCards.map((source) => {
        return {
          label: source.label,
          value: source.value,
          icon:
            typeof source.icon === 'string' ? (
              <img src={source.icon} alt="" />
            ) : (
              source.icon || <BsRssFill className="rss" />
            ),
          removeable: true,
        }
      }),
    ].sort((a, b) => (a.label > b.label ? 1 : -1))
  }, [userCustomCards])

  return (
    <SettingsContentLayout
      title="Sources"
      description={`Your feed will be tailored by following the sources you are interested in.`}>
      <>
        <ConfirmModal
          showModal={confirmDelete.showModal}
          title={`Confirm delete source: ${confirmDelete.option?.label}`}
          description={`Are you sure you want to delete ${confirmDelete.option?.label} source? This action cannot be undone.`}
          onClose={() =>
            setConfirmDelete({
              showModal: false,
              option: undefined,
            })
          }
          onConfirm={() => {
            if (!confirmDelete.option) {
              return
            }

            const newCards = cards.filter((card) => card.name !== confirmDelete.option?.value)
            setUserCustomCards(
              userCustomCards.filter((card) => card.value !== confirmDelete.option?.value)
            )
            setCards(newCards)
            setConfirmDelete({ showModal: false, option: undefined })
          }}
        />
        <ChipsSet
          canSelectMultiple={true}
          options={mergedSources}
          defaultValues={cards.map((source) => source.name)}
          onRemove={(option) => {
            setConfirmDelete({ showModal: true, option: option })
          }}
          onChange={({ option, action }) => {
            const name = option.value
            if (action === 'REMOVE') {
              setCards(cards.filter((card) => card.name !== name).map((card, id) => ({ ...card, id })))
              return
            }
            const source = [...SUPPORTED_CARDS, ...userCustomCards].find((card) => card.value === name)
            if (source && !cards.some((card) => card.name === name)) {
              setCards([...cards, { id: cards.length, name, type: source.type }])
            }
          }}
        />
        {cards.some((card) => card.name === GITHUB_ADVISORIES_SOURCE) && <AdvisoryPackageSettings />}
        <div className="settingRow">
          <p className="settingTitle">Reddit via Redlisten</p>
          <div className="settingContent">
            <RedlistenKeyForm />
            <div className="redditPostLimit">
              <label htmlFor="reddit-post-limit">Posts per Reddit feed</label>
              <select
                id="reddit-post-limit"
                aria-describedby="reddit-post-limit-hint"
                value={normalizeRedditPostLimit(redditPostLimit)}
                onChange={(event) => setRedditPostLimit(Number(event.target.value))}>
                {REDDIT_POST_LIMITS.map((limit) => (
                  <option value={limit} key={limit}>
                    {limit}{limit === DEFAULT_REDDIT_POST_LIMIT ? ' (default)' : ''}
                  </option>
                ))}
              </select>
              <p id="reddit-post-limit-hint">Maximum across the selected subreddits. Redlisten may return fewer recent posts.</p>
            </div>
          </div>
        </div>
        <RssSetting />
      </>
    </SettingsContentLayout>
  )
}
