# App portfolio site

A static site: a home page listing the apps, one page per app, and each app's privacy,
terms and support pages. No dependencies; Node 20 or later builds it.

```bash
node build.mjs           # writes dist/
node build.mjs --serve   # http://localhost:4173, rebuilds when src/ changes
```

## Layout

| Path | What it is |
|---|---|
| `src/site.mjs` | Contact address, home page headline and sections |
| `src/apps/<slug>/app.mjs` | One app: name, status, colours, features, links |
| `src/apps/<slug>/*.html` | That app's support and legal text, as plain HTML fragments |
| `src/apps/<slug>/icon.png`, `icon-256.png`, `shots/`, `img/` | Images, copied as they are |
| `src/styles.css` | The one stylesheet |
| `build.mjs` | Templates and the build |

## Common changes

- **Edit a privacy policy or FAQ:** edit the `.html` fragment. For a policy, also change
  `dateLabel` in that app's `app.mjs`.
- **An app ships:** set `status: 'live'` and add `appStoreId`, `appStoreUrl` and
  `appStoreBadge` (see `koverta/app.mjs`). The page then shows the App Store badge and the
  Smart App Banner.
- **Hide or show an app on the home page:** `listed: false` keeps its pages but removes the
  card. `featured: true` gives it the large card.
- **Keep a legal page as a draft:** give it `draft: true` and the build skips it. In any
  fragment, `{{CONTACT_EMAIL}}` is filled from `site.mjs`; the build fails if any other
  placeholder is left.
- **Add an app:** copy a folder in `src/apps/`, rename it, set `slug` to the folder name, and
  add `icon.png` (512 px) and `icon-256.png`.
- **Another language for an app:** see `locales` in `fridgie/app.mjs`.

## Addresses that must not move

These are compiled into shipped apps or registered with Apple and Google:

| Address | Used by |
|---|---|
| `/koverta/`, `/koverta/#support` | Koverta's App Store support and marketing URL |
| `/koverta/privacy/` | Koverta app (Settings, paywall) and App Store Connect |
| `/koverta/icon.png` | Social preview image |
| `/savr/`, `/savr/#support`, `/savr/privacy/` | Savr app and its Google sign-in consent screen |

Fridgie still uses the old `drawingstickers-site` repository
(`https://nikolicdusan.github.io/drawingstickers-site/privacy.html` is in the app and in
App Store Connect). Its pages are also here under `/fridgie/`, and the build writes
redirects at `/drawingstickers-site/...` that take over if that repository's Pages is ever
switched off. To move Fridgie fully: change `PRIVACY_POLICY_URL` in the app and the URLs in
App Store Connect to the `/fridgie/` addresses, ship that build, then retire the old
repository.

## Publishing

The site is made to replace the contents of the `nikolicdusan.github.io` repository, so
every address above stays the same. `.github/workflows/pages.yml` builds and publishes on
each push to `main`, once Settings → Pages → Source is set to "GitHub Actions".

All links inside the site are relative, so it also works on any other static host. If it
moves off GitHub Pages, update `baseUrl` in `src/site.mjs` and the "This website" section of
Savr's privacy policy, which says the page is hosted by GitHub Pages.

The pages load nothing from other sites (no fonts, scripts or analytics); the privacy
policies say so. The one exception is Apple's App Store badge image on the Koverta page.

The light/dark toggle keeps the visitor's choice in the browser's local storage (key
`theme`). It is not a cookie and is never sent anywhere. With no choice stored, pages
follow the system setting.
