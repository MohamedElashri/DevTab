import { useState } from 'react'
import { normalizeAdvisoryPackages } from 'src/features/cards/api/githubAdvisories'
import { GITHUB_ADVISORIES_SOURCE } from 'src/features/cards/config/developerFeeds'
import { useUserPreferences } from 'src/stores/preferences'

export function AdvisoryPackageSettings() {
  const settings = useUserPreferences((state) => state.cardsSettings[GITHUB_ADVISORIES_SOURCE])
  const setCardSettings = useUserPreferences((state) => state.setCardSettings)
  const [saved, setSaved] = useState(false)

  return (
    <div className="settingRow">
      <label className="settingTitle" htmlFor="advisory-packages">GitHub advisory packages</label>
      <div className="settingContent">
        <form
          className="form rssForm"
          onSubmit={(event) => {
            event.preventDefault()
            const input = new FormData(event.currentTarget).get('packages')
            setCardSettings(GITHUB_ADVISORIES_SOURCE, {
              sortBy: '',
              advisoryPackages: normalizeAdvisoryPackages(typeof input === 'string' ? input : ''),
            })
            setSaved(true)
          }}>
          <input
            id="advisory-packages"
            name="packages"
            type="text"
            maxLength={600}
            defaultValue={settings?.advisoryPackages?.join(', ')}
            placeholder="react, next, @scope/package"
            aria-describedby="advisory-package-hint"
            onChange={() => setSaved(false)}
          />
          <button type="submit" className="button small">Save</button>
        </form>
        <p id="advisory-package-hint" className="settingHint">
          Separate package names with commas. Leave blank for all packages in the selected ecosystem.
          DevTab sends these names to GitHub to filter advisories.
        </p>
        {saved && <p className="settingHint" role="status">Package filter saved.</p>}
      </div>
    </div>
  )
}
