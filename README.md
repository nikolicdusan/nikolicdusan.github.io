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

The apps and store listings still hold these as `https://nikolicdusan.github.io/...`
addresses. GitHub forwards every one of them to `https://merglo.dev/...` for as long as
`merglo.dev` is the custom domain of this repository, so they keep working without an app
update. They break if the domain lapses; removing the custom domain in Settings → Pages
brings the `github.io` addresses back.

Fridgie still uses the old `drawingstickers-site` repository
(`https://nikolicdusan.github.io/drawingstickers-site/privacy.html` is in the app and in
App Store Connect; it is forwarded to `merglo.dev/drawingstickers-site/` the same way). Its
pages are also here under `/fridgie/`, and the build writes
redirects at `/drawingstickers-site/...` that take over if that repository's Pages is ever
switched off. To move Fridgie fully: change `PRIVACY_POLICY_URL` in the app and the URLs in
App Store Connect to the `/fridgie/` addresses, ship that build, then retire the old
repository.

## Publishing

The site lives in the `nikolicdusan.github.io` repository and is served by GitHub Pages at
`https://merglo.dev`. `.github/workflows/pages.yml` builds and publishes on each push to
`main` (Settings → Pages → Source is "GitHub Actions").

The custom domain is a repository setting (Settings → Pages → Custom domain), not a file:
with a GitHub Actions deployment a `CNAME` file is ignored.

All links inside the site are relative, so it also works on any other static host. If it
moves off GitHub Pages, update `baseUrl` in `src/site.mjs` and the "This website" section of
Savr's privacy policy, which says the page is hosted by GitHub Pages.

### DNS for merglo.dev

| Name | Type | Value |
|---|---|---|
| `merglo.dev` | A | `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` |
| `merglo.dev` | AAAA | `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153` |
| `www.merglo.dev` | CNAME | `nikolicdusan.github.io` |

With the `www` record in place GitHub forwards `www.merglo.dev` to `merglo.dev`.

### Switching to merglo.dev (one time)

Do this in one sitting, outside any launch or App Store event, and in this order. Between
step 3 and the certificate being issued, the `github.io` links in the apps forward to a
domain that cannot be opened yet (`.dev` only loads over HTTPS).

1. Any time before: verify the domain on GitHub (profile Settings → Pages → Add a domain,
   then add the TXT record it shows). This stops anyone else claiming it on GitHub Pages.
2. Where the DNS is managed: take `merglo.dev` and `www.merglo.dev` off the old site, then
   add the records above. Wait until `dig +short merglo.dev` shows the four A addresses.
3. Repository Settings → Pages → Custom domain: enter `merglo.dev` and save. Wait for the
   DNS check and the certificate, then tick "Enforce HTTPS".
4. Merge the change that sets `baseUrl` to `https://merglo.dev`.
5. Check `https://merglo.dev/koverta/privacy/` and that
   `https://nikolicdusan.github.io/koverta/privacy/`, `/savr/privacy/` and
   `/drawingstickers-site/privacy.html` forward and open.
6. Later, at leisure: change the URLs in App Store Connect and on Savr's Google sign-in
   consent screen to the `merglo.dev` addresses.

The pages load nothing from other sites (no fonts, scripts or analytics); the privacy
policies say so. The one exception is Apple's App Store badge image on the Koverta page.

The light/dark toggle keeps the visitor's choice in the browser's local storage (key
`theme`). It is not a cookie and is never sent anywhere. With no choice stored, pages
follow the system setting.
