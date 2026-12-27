# Changelog

## 1.1.0

- Link a localized license page from the footer, article notices and RSS. Set `layout: license` for a policy page without article metadata.
- Credit compilers and identify sources on excerpt pages. Keep the original work outside the site's default article license.
- Support an optional code license and a link to its terms on articles containing code. Sites choose their own terms.
- Respect article authors in RSS, including multiple authors. Use a contributor credit for compilations and show the full default CC 4.0 label in feeds without a policy page.
- Link the article title to the original when both title and permalink are enabled.

## 1.0.1

- Serve one cacheable article index per language and load it when the random or popular tab is first opened.
- Cache footer statistics and interface translations per language, and skip article totals when the footer counter is disabled.
- Move the mobile table of contents into the shared script and keep nested links visible after in-page navigation and viewport changes.
- Fetch lyrics only during playback when lyrics are enabled, cancel requests on track changes, and reuse previously loaded lyrics.
- Load heatmap styles only where the heatmap appears and remove its dismissal listener when leaving the page.

## 1.0.0

- Add multilingual Markdown announcements with shared defaults and per-language overrides.
- Unify the winter and classic skins across the homepage, article pages, galleries, search, and floating player.
- Add a project gallery with responsive covers, Markdown introductions, and detail dialogs.
- Support localized email links and custom media collection destinations.
- Add local demo screenshots and move detailed settings into a dedicated configuration guide.

- Load resource links and their images on first expansion in the friend directory.

- Add a preloaded Waline moments wall with thread dialogs and a fixed-width, translucent friend directory with foldable site and application details.

- Show localized loading feedback for in-page navigation, fall back to a full load after 15 seconds, scroll before page scripts finish, and reuse KaTeX libraries across pages.

- Group generated theme scripts and styles under `assets/js/` and `assets/css/`, retaining fingerprinted URLs and lazy-loaded collection modules.

- Publish fetched image originals and responsive variants under `ruri-media/remote/` instead of the site root.

- Add opt-in multilingual arts and culture pages with configurable categories and Bangumi/NeoDB/Douban sources, build-time snapshots or live anime API, per-page lazy loading, ratings, comments and progress.
- Preserve valid collection snapshots on upstream failures, skip unchanged data writes, and support local Douban exports.
- Add optional `ruri.friendsShuffle` to shuffle friend links within each group on page load and in-page navigation; disabled by default.
- Generate responsive WebP variants for covers and content images at build time, with `srcset`/`sizes`, lazy loading and original-size lightbox fallback.
- Add `description.html` so pages without a handwritten description reuse the first 80 characters of body text; cards, meta tags and share links share the same excerpt.
- Add optional `ruri.images.remoteSources` mapping to rewrite CDN prefixes to a fetchable origin during builds.
- Add the solar-system and Voyager default SVG favicon, seven-size ICO up to 256×256, Apple/Android PNGs, and source artwork.
- Fold the mobile music player into a vertical title rail; the first touch expands controls without starting playback.
- Add a mobile article contents drawer that follows in-page navigation and viewport changes, hidden on pages without headings.
- Remove the empty mobile article sidebar space and align floating controls and lyrics.
- Add Hugo Module metadata and a full-example Module build regression check.
- Rewrite Chinese and English installation/configuration guides with Module and Git submodule workflows.
- Remove legacy JSON search output, unused translations/styles/helpers, and share friend-card rendering without merging categories.
- Compact the expanded floating music player and control spacing.

- Add code language/copy/collapse tools, local PhotoSwipe and QR dialogs.
- Restore multilingual Pagefind search with highlighting and pagination.
- Show Waline article counts and configurable footer word/reading totals.
- Honor page copyright overrides and explicit false in pages and RSS.
- Simplify audio configuration to player.audio (legacy fallback retained).
- Include vendored library licenses and copyright/subpath regression tests.


## 0.1.0-rc.1 (unpublished)

Independent example and tests; optional configuration; site-owned editorial copy;
explicit page layouts; four-language player controls; subdirectory menu links;
safe RSS; generic cover fallback; disconnect previous TOC observer on navigation;
license attribution and distribution boundaries.
