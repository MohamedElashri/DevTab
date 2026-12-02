# Changelog

All notable changes to DevTab are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.4.3] - 2026-12-02

### Added

- Opt-in cards for new Homebrew formulae and casks, the GitHub Advisory Database, arXiv computer science subjects, and newly listed tools on Terminal Trove.
- GitHub advisory filters for ecosystems and followed packages.

## [1.4.2] - 2026-11-23

### Changed

- Make the optional Ko-fi tip easy to find in About and keep it visible while browsing the app information.
- Add a Ko-fi badge to the README and use the `melashri.net/software` catalog for project links.

## [1.4.1] - 2026-11-23

### Changed

- Add an About tab with version information, project links, and an optional Ko-fi tip link.

## [1.4.0] - 2026-11-20

### Added

- Optional Redlisten setup in onboarding, with local key storage and key management in Sources.
- A Reddit post limit of 10, 25, or 50 per feed, with 25 by default.

### Changed

- Build the Reddit feed from My Stack automatically. Tech and individual topic views each use a single feed request.
- Add a setup button to the paused Reddit card and clarify key status and feed limits in Sources.
- Cache posts across tabs and restarts. Limit each feed to one refresh attempt every 24 hours and each browser profile to 20 requests per UTC day.
- Show specific Redlisten key, plan, quota, and service errors. Keep cached posts visible during provider cooldowns.

## [1.3.2] - 2026-11-20

### Changed

- Replace the Reddit feed with an update about the loss of public access and a button to disable the card.
- Stop requesting the Reddit host permission for built-in feeds.

## [1.3.1] - 2026-11-08

### Added
- Separate Firefox and Chrome build directories and ZIP packages, with Make and npm commands for each browser or both together.
- Browser install badges in the README.
- Background messaging tests and CI packaging for both browsers.

### Changed
- Use a Chrome service worker while preserving Firefox's background script and Gecko settings.
- Shorten the manifest description to address the Chrome Web Store's excessive-keywords rejection.
- Remove the unused storage permission; preferences and bookmarks continue to use localStorage.

### Fixed
- Support asynchronous background responses across both browsers.
- Include the HTML entry point and required configuration in the Firefox source archive.

## [1.3.0] - 2026-10-17

### Changed
- **Zero Third-Party Runtime Dependencies**: DevTab now runs exclusively on React 19 core (`react` and `react-dom`), eliminating all 20 external runtime libraries.
- **Native Data Query & Caching**: Replaced `@tanstack/react-query` and its persisters with an internal `QueryClient` and `useQuery` hook powered by React 19 `useSyncExternalStore`, featuring stale-while-revalidate, request deduplication, and offline `localStorage` caching.
- **Native Routing**: Replaced `react-router-dom` with a lightweight native hash router.
- **Native State Management**: Replaced `zustand` with an internal reactive store using `useSyncExternalStore` with automatic `localStorage` persistence.
- **Native Icons**: Replaced `react-icons` with inlined, zero-overhead SVG icon components.
- **Native Drag-and-Drop**: Replaced `@dnd-kit` with native HTML5 drag-and-drop and accessible keyboard reordering (`ArrowLeft` / `ArrowRight`).
- **Native UI Components**: Replaced `react-select`, `react-modal`, and `@szhsin/react-menu` with tailored, accessible native React components.
- **Native Utilities**: Replaced `timeago.js`, `react-responsive`, `react-error-boundary`, `react-spinners`, `clsx`, `react-simple-toasts`, and `react-share` with internal utilities and hooks.
- **Single Source of Truth Versioning**: Consolidated version number strictly to `package.json`, automatically injecting it into `dist/manifest.json` and client runtime via Vite at build time.
- **Component Consolidation**: Unified duplicate article row items into a shared `ArticleCardItem` component across Hacker News, Lobsters, Reddit, and RSS cards; consolidated list and placeholder components into `ListComponent.tsx`.
- **Dead Code & Asset Removal**: Removed obsolete storage wrappers, unused string utilities, empty feed directories, and orphaned icons (`icon_hackernoon.jpeg`, `icon_hashnode.png`).
- ** Reddit fallback**: Add reddit fallback to `.rss` when `.json` not working and show error instead of No items

---

## [1.2.2] - 2026-08-18

### Added
- Make targets for automated version bumping and release packaging.
- Product Hunt card integration via RSS feed.

[1.4.0]: https://github.com/MohamedElashri/DevTab/releases/tag/v1.4.0
[1.3.2]: https://github.com/MohamedElashri/DevTab/compare/v1.3.1...v1.3.2
[1.3.1]: https://github.com/MohamedElashri/DevTab/compare/v1.3.0...v1.3.1
[1.3.0]: https://github.com/MohamedElashri/DevTab/compare/v1.2.2...v1.3.0
[1.2.2]: https://github.com/MohamedElashri/DevTab/releases/tag/v1.2.2
