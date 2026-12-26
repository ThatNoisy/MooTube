<div align="center">

<img src="public/app-icon-512.png" alt="MooTube app icon" width="120" />

# MooTube

**A YouTube, but better than those cows.**

A calm, local-first, deeply customizable way to watch and discover YouTube videos on the web, Android, and iOS. No ads from MooTube. No trackers. No account required.

[![License: MIT](https://img.shields.io/badge/license-MIT-8b5cf6.svg)](LICENSE)
[![No-ads policy](https://img.shields.io/badge/policy-no%20ads-c8f56a.svg)](MOOTUBE_NO_ADS_POLICY.md)
[![React](https://img.shields.io/badge/React-19-61dafb.svg)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8-646cff.svg)](https://vite.dev/)
[![Capacitor](https://img.shields.io/badge/Capacitor-8-119eff.svg)](https://capacitorjs.com/)

[Features](#features) · [No-ads promise](#the-mootube-promise) · [Quick start](#quick-start) · [Google setup](#google-and-youtube-setup) · [Mobile apps](#mobile-apps) · [Project structure](#architecture-and-project-structure) · [License](#license)

</div>

---

## What is MooTube?

MooTube is a self-hosted, client-side video front end built around the official YouTube embedded player and the YouTube Data API v3. It replaces the usual noisy watch page with a focused, customizable space: curated collections, a clean player, a local library, optional YouTube playlist import, real YouTube comments and like counts, and a full design Studio.

Everything you save — library, history, playlists, themes, and settings — stays in your browser. MooTube has no backend, no database, no analytics, and no advertising system.

The same React app is packaged for Android and iOS with Capacitor. The repository includes the full native projects, generated app icons and splash screens, asset-generation scripts, and a GitHub Actions workflow that builds an Android APK and an iOS IPA.

> **Independence:** MooTube is a fan-made project. It is not affiliated with, endorsed by, or sponsored by YouTube or Google.

---

## The MooTube promise

MooTube has a permanent product policy: [`MOOTUBE_NO_ADS_POLICY.md`](MOOTUBE_NO_ADS_POLICY.md). The About page (`#/about`) shows this exact promise:

> **MooTube is built for people who just want to watch videos. No advertisements. No sponsored interruptions. No hidden ad placements. Just videos, discovery, and customization. Always.**

What that means in practice:

- MooTube never shows banner, overlay, pop-up, pre-roll, mid-roll, or post-roll ads of its own.
- MooTube has no ad SDKs, ad networks, sponsored cards, paid placements, affiliate links, or ad revenue code.
- No setting, plugin, or remote switch can turn advertising on.
- Watching and discovery never depend on paying. There is no paid plan, because there are no ads to remove.
- Your library, history, themes, and settings stay in your browser. MooTube has no servers for your data and no trackers of its own.

**Where YouTube's part begins:** Videos play in the official YouTube embedded player, which YouTube controls. YouTube may show its own ads inside the video. MooTube does not block, skip, or change YouTube ads, and it does not claim that the official player is ad-free. The no-ads promise covers MooTube's own pages, menus, recommendations, Studio, and player controls.

The promise is enforced in code and checked on every build by [`scripts/verify-no-ads.mjs`](scripts/verify-no-ads.mjs). See [No-ads policy enforcement](#no-ads-policy-enforcement).

---

## Features

### Watch and discover

- **Curated catalog** — handpicked videos organized into themed collections and six moods: Focus, Music, Learn, Film, Talks, and Nostalgia. Topics let you filter further into Live, Trailers, Open films, and Retro.
- **Home** — recommended rows, topic filters, continue watching, your playlists, and a Studio promotion.
- **Discover** — browse the whole catalog by mood, with category counts and creator collections.
- **Trending** — a handpicked trending list from the MooTube catalog.
- **Subscriptions** — browse featured channels from the catalog and their videos. MooTube cannot read your YouTube subscriptions; Subscribe on a watch page stores a local marker in this browser only.
- **Search and paste** — search the MooTube catalog, or paste almost any YouTube link (`youtube.com/watch?v=…`, `youtu.be/…`, `/shorts/…`, `/embed/…`, `/live/…`, `youtube-nocookie.com`, or a bare 11-character video ID). Start times from `t`, `start`, or `time_continue` are understood. Catalog misses offer a one-click search on YouTube.
- **Official YouTube player** — full playback through the YouTube IFrame Player API, with no downloaded or proxied video.
- **Custom player controls** — play/pause, volume, timeline, configurable skip buttons, playback speed (0.5×–2×), loop, theater mode, focus mode, and ambient glow.
- **Queue and autoplay** — line up videos from any card or the Up Next rail. Queue items play from the top; autoplay can continue with the next playlist item, the next catalog suggestion, or stop.
- **Playlist watch room** — imported playlists appear in the watch rail with your current position, next item, and a saved resume point.
- **Watch page actions** — Like, Save to Watch Later, Share (copy link), and Open on YouTube.
- **Live streams** — live catalog entries use the current broadcast and can find a new broadcast when a channel rotates streams. See [Live streams](#live-streams).
- **Comments and like counts** — real public data from YouTube when an API key or write-enabled Google session is available. See [Comments and likes](#comments-and-likes).
- **Error help** — clear messages for embedding restrictions, ended live streams, sign-in bot checks, and broken links, plus automatic live refresh on embed errors.

### Library, playlists, and history

- **Watch Later** — save any video from a card or the watch page.
- **Queue** — add, reorder, remove, clear, and play; up to 100 queued videos.
- **History and resume** — MooTube records what you watch in this browser, holds up to 80 entries, saves playback progress while you watch, and resumes where you stopped. Removing a history item is supported.
- **Liked** — local liked videos when write access is off, and synced with your real YouTube like when write access is on.
- **YouTube playlist import** — sign in with Google to read your playlists and Liked videos list, then import the ones you choose. Re-importing refreshes a playlist and keeps its last played item. Each playlist is capped at 500 playable items, and up to 60 playlists are kept locally.
- **Imported playlist page** — cover art, video count, resume state, play-all/resume actions, and item removal.
- **No YouTube password** — Google sign-in uses Google Identity Services; MooTube never sees your Google credentials.

### Make it yours: MooTube Studio

Open **Studio** from the sidebar, top bar, or the footer at `#/studio` (also reachable at `#/customize`). Every change previews and applies to the real app immediately, and saves automatically in this browser.

| Area | Options |
| --- | --- |
| **Themes** | 12 built-in presets (Midnight Violet, Neon City, Golden Hour, Ocean Glass, Cotton Candy, Paper & Ink, Forest Calm, Aurora Dream, Velvet Rose, Terminal Green, Synthwave Sunset, Arctic Day), dark / light / system modes, saved themes, random “Surprise me” preset, apply, delete |
| **Icons & mascots** | 8 cow variants (Classic Moo, Cool Shades, Royal Crown, Pixel Moo, Starstruck, Party Moo, Sleepy Moo, Love Moo) for the app icon and mascot, with live previews (the browser-tab icon changes at once; phone launcher icons update on the next app build) |
| **Colors & background** | Accent color wheel, hex input, 16 swatches, random accent, 14 gradients and textures (Violet, Aurora, Nebula, Sunset, Ocean, Blossom, Forest, Ember, Retro, Candy, Paper, Sky, Midnight, Mono), no wallpaper, or your own image by upload or URL; wallpaper blur and dim controls |
| **Layout & fonts** | Modern / compact / minimal layouts, cozy / compact / roomy density, thumbnail size, 8 font choices (Manrope, Outfit, Plus Jakarta Sans, Space Grotesk, JetBrains Mono, Editorial with Instrument Serif headlines, System UI, and Custom font using a family name plus a Google Fonts CSS link or direct `.woff2` / `.ttf` URL), reduce motion |
| **Navigation** | Reorder sidebar items, hide items, and choose the five items shown in the mobile bottom bar (Home is always kept) |
| **Topics** | Reorder and hide home/search topic chips, including categories and extra topics |
| **Player** | Autoplay next, default volume, start muted, default speed, loop by default, keyboard shortcuts on/off, skip step (5 / 10 / 15 seconds), ambient glow, show/hide the Up Next rail, and show/hide skip, volume, time, loop, speed, theater, and focus controls |
| **Import / Export** | Save themes, export the current theme as a `mootube-theme` JSON file, export a full `mootube-backup` (settings + saved themes), import a JSON file, or paste a `MOOTUBE:…` share code; reset everything |

### Privacy and local-first behavior

- No account is needed to watch, search, queue, or customize.
- No MooTube server, database, telemetry, or analytics.
- Library, history, playlists, themes, and settings remain in browser storage on this device.
- Google sign-in and the API key are optional. They are used only for the YouTube features you ask for.
- You can sign out at any time; sign-out revokes the Google token when possible and clears the stored session.

---

## Live streams

A YouTube live embed needs the **current broadcast video ID**. A hardcoded ID goes stale when a channel ends a stream and starts a new one, so MooTube combines the official player with a live lookup:

1. Live catalog entries carry a `channelId` and `liveMatch` title hints.
2. When you open a live page, MooTube plays the catalog video ID with the official YouTube player.
3. **Refresh live** (on the watch page) or an automatic refresh on player errors `100`, `101`, `150`, and `5` calls YouTube Data API v3 `search.list` with `channelId`, `eventType=live`, `type=video`, `order=date`, and `maxResults=12`.
4. `pickLiveCandidate` prefers a broadcast whose title matches the entry's hints, avoids other catalog live IDs for the same channel, and otherwise falls back to the newest live result.
5. If a different broadcast is found, MooTube swaps the iframe video ID, title, live viewer count, comments, and like target to that broadcast without reloading the page.
6. Results are cached in memory and `sessionStorage` (`mootube.liveCache.v1`) for 8 minutes when a stream is found and 90 seconds when no live stream is found. A `search.list` call costs 100 Data API quota units, so caching matters.

**What you need:** playback itself needs no key. Live lookup needs a YouTube Data API key or a Google session with access to `search.list`. Without either, the manual **Refresh live** button opens Google setup.

**Limits to know:**

- The YouTube `live_stream?channel=…` embed URL was tested and proved unreliable (it returned “This video is unavailable” for several channels), so MooTube does not use it.
- MooTube cannot discover a live stream for an arbitrary pasted channel URL; refresh works for catalog entries that include a channel ID. The exported `resolveChannelHandle` helper maps an `@handle` to a channel ID when building new live entries.
- Some channels block embedding or YouTube may require sign-in / bot confirmation in shared or cloud browsers. MooTube then shows the live-specific error panel with Refresh live, Try again, and Open on YouTube.
- If no matching live stream is running, MooTube says so and does not show a fake stream.

Catalog live entries at the time of writing: Lofi Girl's lofi hip hop radio and a synthwave radio entry. Live IDs still need occasional updates when a channel's current broadcast changes; Refresh live solves the common rotation case.

---

## Comments and likes

MooTube reads real public data from YouTube Data API v3. Nothing is made up: if live counts or comments cannot be loaded, MooTube shows setup guidance or an error instead of placeholder numbers.

### Read path

- **Video details** — `videos.list` (`snippet,statistics,liveStreamingDetails`) supplies the title, view count, published age, like count, comment count, live status, and concurrent viewers.
- **Comments** — `commentThreads.list` fetches up to 20 top-level threads per page with `snippet,replies`, `order=relevance` (Top) or `order=time` (Newest), and `textFormat=plainText`. Thread replies included in the response are shown inline. **Load more** fetches the next page.
- **Authentication for reads** — an API key is enough for public data. A Google session with the write scope can also be used.

### Interaction

- **Like** — with write access, the button calls `videos.rate` (`rating=like` or `rating=none`) and shows a real YouTube like. Without write access, it keeps MooTube's original local-library behavior and explains how to turn on real YouTube likes.
- **Post a comment** — `commentThreads.insert` posts a top-level comment when you have write access. The 10,000-character limit is enforced in the UI and API layer.
- **Reply** — `comments.insert` posts a reply to a thread. Replies open inline with a reply box.
- **No silent actions** — MooTube never likes or comments on its own. Every write needs a click and a write-enabled Google session.

### Permissions

MooTube asks for two different Google scopes at different times:

| Scope | When it is requested | Used for |
| --- | --- | --- |
| `https://www.googleapis.com/auth/youtube.readonly` | “Continue with Google” | Reading your playlists and Liked videos list for import |
| `https://www.googleapis.com/auth/youtube.force-ssl` | Only when you press **Turn on YouTube likes & comments** | Posting likes, top-level comments, and replies; also accepted for reading comments |

Read-only sign-in cannot post likes or comments. Comments and likes show a setup gate until an API key or write-enabled session is available. YouTube may also turn off comments for a video; MooTube maps that case to a clear message. If a Google Cloud project is in Testing mode, only added test users can grant access.

---

## Google and YouTube setup

MooTube works without any Google configuration. Add credentials only for playlist import, live refresh, comments, like counts, likes, and comment posting.

### 1. Create a Google Cloud project and enable the API

1. Open the [Google Cloud Console](https://console.cloud.google.com/) and create a project (or pick an existing one).
2. Go to **APIs & Services → Library** and enable **YouTube Data API v3**.
3. Wait a minute for the change to propagate.

### 2. Optional: Google OAuth Client ID (playlist import and write actions)

1. In **Google Auth Platform / OAuth consent screen**, choose **External**. While the app is in **Testing**, add your own Google account under **Test users**.
2. Go to **Credentials → Create credentials → OAuth client ID** and choose **Web application**.
3. Under **Authorized JavaScript origins**, add every origin you use, for example:
   - `http://localhost:5173` for the default Vite dev server,
   - your production URL (for example `https://your-site.example`),
   - any cloud preview origin you use while developing.
4. Copy the Client ID (it ends in `.apps.googleusercontent.com`).
5. Paste it into MooTube's **Google setup** dialog, or set `VITE_GOOGLE_CLIENT_ID` at build time.

You do not need a client secret. This is a browser-side Google Identity Services token flow.

### 3. Optional: YouTube Data API key (public reads and live lookup)

1. In the same project, go to **Credentials → Create credentials → API key**.
2. Restrict the key to **YouTube Data API v3**.
3. For a website key, add **Website restrictions** for your origins.
4. Copy the key (it starts with `AIza`) and save it in MooTube's **Google setup → Comments, likes & live** section, or set `VITE_YOUTUBE_API_KEY` at build time.

API keys for browser apps are public identifiers, not passwords, but you should still restrict them so other sites cannot use your quota. Keys entered in the app are stored in this browser's local storage.

### 4. Build-time environment variables

Create `.env.local` in the project root (ignored by Git) or set the variables in your hosting provider's build settings:

```dotenv
VITE_GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
VITE_YOUTUBE_API_KEY=AIzaYourRestrictedKey
```

Both are optional. Values entered in the app's setup dialog are stored locally and override the build-time defaults. Clearing the field in the setup dialog lets MooTube fall back to the build-time value again.

### What works with which setup

| Capability | Nothing configured | Data API key | Google sign-in (read-only) | Google write permission |
| --- | --- | --- | --- | --- |
| Watch videos, search catalog, paste links | Yes | Yes | Yes | Yes |
| Queue, Watch Later, local history, themes | Yes | Yes | Yes | Yes |
| Import your YouTube playlists and Liked videos | No | No | Yes | Yes |
| Real view / like / comment counts | No | Yes | Yes (public data with token) | Yes |
| Comments reading | No | Yes | No | Yes |
| Refresh live streams | No | Yes | Yes (public search) | Yes |
| Like on YouTube / post comments / reply | No | No | No | Yes |

### Quota notes

The YouTube Data API has a default daily quota of 10,000 units per project. `search.list` (used by live refresh) costs 100 units per uncached call; most list calls cost 1 unit. MooTube caches live lookups and labels quota errors with guidance. If the quota is exhausted, use another key or Client ID, or wait until the quota resets at midnight Pacific time. Google may show `accessNotConfigured`, `keyInvalid`, `commentsDisabled`, `insufficientPermissions`, or similar errors; MooTube maps these to readable messages.

---

## Quick start

### Requirements

- **Node.js 24** (same as CI; Vite 8 requires a modern Node release)
- **npm** (lockfile is `package-lock.json`)
- A modern browser with JavaScript enabled

### Run the web app

```bash
# 1. Install dependencies from the lockfile
npm ci

# 2. Start the Vite dev server on http://localhost:5173
npm run dev

# 3. Production checks and build
npm run build

# 4. Preview the built app on http://localhost:4173
npm run preview
```

`npm run dev` binds to `0.0.0.0`. Vite prints the exact local URL and port. For a LAN or tunnel preview, use that bound address.

### What `npm run build` does

1. `node scripts/verify-no-ads.mjs` — checks source, dependencies, native projects, and policy files.
2. `tsc --noEmit` — strict TypeScript check with no emitted files.
3. `vite build` — bundles the app to `dist/` (with relative `base: './'`, so it can be hosted from a subfolder).
4. `node scripts/verify-no-ads.mjs --dist` — scans the built bundle as well.

A failure at any step fails the build.

### Static hosting

The build output is plain static files. MooTube uses hash routing (`#/watch?v=…`), so no server rewrites are needed. Upload `dist/` to GitHub Pages, Cloudflare Pages, Netlify, Vercel, any static host, or your own web server. If you set `VITE_GOOGLE_CLIENT_ID` / `VITE_YOUTUBE_API_KEY`, set them before building, and add the final site origin to the OAuth client's Authorized JavaScript origins.

There is no MooTube backend to deploy. If you host the site and want the public API key embedded at build time, restrict that key to YouTube Data API v3 and your site's origin.

---

## Routes

MooTube uses hash routes. All routes are reachable from the sidebar, top bar, footer, or direct links.

| Route | Page |
| --- | --- |
| `#/` | Home |
| `#/discover` | Discover (`#/discover?cat=music`, `film`, `learn`, `talk`, `nostalgia`, `focus`) |
| `#/trending` | Trending picks |
| `#/subscriptions` | Catalog channel browser |
| `#/search?q=…` | Search results for the local catalog |
| `#/watch?v=<videoId>` | Watch page (optional `&t=<seconds>` and `&list=<playlistId>`) |
| `#/library?tab=watch-later` | Watch Later |
| `#/library?tab=queue` | Queue |
| `#/library?tab=history` | History and resume |
| `#/library?tab=liked` | Liked videos |
| `#/playlists` | Imported playlists |
| `#/playlist?id=<playlistId>` | Playlist watch room |
| `#/you` | Your YouTube: Google sign-in, account, playlist import |
| `#/studio` (or `#/customize`) | MooTube Studio |
| `#/about` | About, no-ads promise, privacy, provider notice |

Pasted YouTube links can be entered in the top search bar. Valid links open directly in `#/watch`; start times are converted to seconds.

### Keyboard shortcuts

| Keys | Action |
| --- | --- |
| `Space` / `K` | Play or pause (watch page) |
| `J` | Back 10 seconds |
| `L` | Forward 10 seconds |
| `←` / `→` | Seek 5 seconds |
| `M` | Mute or unmute |
| `N` | Next video |
| `F` | Fullscreen |
| `T` | Theater mode |
| `Z` | Focus mode |
| `Esc` | Leave focus or theater mode / close dialogs |
| `/` | Focus the search bar |
| `Ctrl+K` / `Cmd+K` | Focus the search bar |
| `?` | Open the shortcut sheet |

Shortcuts pause while you type in an input, text area, select, or editable element, and when a dialog is open. Player shortcuts can be turned off in **Studio → Player**.

---

## Mobile apps

MooTube is packaged with **Capacitor 8** (`@capacitor/core`, `@capacitor/android`, `@capacitor/ios`). The app ID is `com.mootube.app`, the app name is `MooTube`, and the web build output is copied from `dist/`.

### Included native projects

- `android/` — Gradle project, Android SDK 36 compile/target, minimum SDK 24, Java 21, launcher icons, splash screens for portrait/landscape and light/night modes.
- `ios/` — Xcode project (`App.xcodeproj`, scheme `App`), Swift app delegate and scene delegate, asset catalogs, app icon, launch storyboard, splash images, and Swift Package Manager setup under `CapApp-SPM`.
- `assets/` — source icons, splash images, and SVGs used by Capacitor Assets.
- `scripts/mobile-assets.mjs` — regenerates the brand assets (solid icon, adaptive foreground/background, splash, web favicons) from SVG with Sharp.

Capacitor configuration lives in [`capacitor.config.ts`](capacitor.config.ts): dark launch background `#0b0a14`, Android scheme `https`, mixed content disabled, iOS `contentInset: 'never'`, and system bars handled with CSS insets.

### Local mobile commands

```bash
# Build the web app and copy it into both native projects
npm run mobile:sync

# Copy the web build into Android or iOS only
npm run android:sync
npm run ios:sync

# Build the web app, sync Android, and assemble a debug APK
npm run android:apk

# Open the native projects in Android Studio / Xcode
npm run android:open
npm run ios:open
```

Local Android builds need JDK 21, the Android SDK with platform 36 and build-tools 36.0.0, and a configured SDK location. Local iOS builds need macOS with Xcode. `android/local.properties` is ignored by Git.

To regenerate icons and splash screens before syncing, run:

```bash
node scripts/mobile-assets.mjs
npx capacitor-assets generate --android --ios
```

### GitHub Actions build workflow

[`.github/workflows/build-mobile.yml`](.github/workflows/build-mobile.yml) builds both apps and optionally publishes a GitHub Release. It is already included in this repository.

**Run it by hand:** Actions → **Build MooTube mobile apps** → **Run workflow**. Choose Android and/or iOS, and optionally enter a release tag (for example `v1.0.0`). Pushing a tag that starts with `v` also starts the workflow and publishes a release.

| Job | Runner | Output |
| --- | --- | --- |
| **Android APK** | `ubuntu-latest`, Node 24, Java 21, Android SDK 36 | `MooTube-android-debug.apk` always; `MooTube-android-release.apk` when Android signing secrets are present |
| **iOS IPA** | `macos-latest`, Node 24, latest stable Xcode | `MooTube-ios-unsigned.ipa` always; `MooTube-ios-signed.ipa` when Apple signing secrets are present |
| **Publish GitHub Release** | `ubuntu-latest` | Attaches the built files to a GitHub Release when a tag or `release_tag` input is given |

Each job runs `npm ci`, `npm run verify:no-ads`, the asset generation, `npm run build`, `npx cap sync`, and the native build. The workflow uses `permissions: contents: write` for releases and has a concurrency group per ref.

**Optional Android signing secrets** (add under Settings → Secrets and variables → Actions):

| Secret | Purpose |
| --- | --- |
| `ANDROID_KEYSTORE_BASE64` | Base64-encoded release keystore |
| `ANDROID_KEYSTORE_PASSWORD` | Keystore password |
| `ANDROID_KEY_ALIAS` | Key alias |
| `ANDROID_KEY_PASSWORD` | Key password |

Without these, the workflow still builds and uploads a debug APK.

**Optional Apple signing secrets and variables:**

| Name | Kind | Purpose |
| --- | --- | --- |
| `IOS_CERTIFICATE_BASE64` | Secret | Base64-encoded `.p12` distribution certificate |
| `IOS_CERTIFICATE_PASSWORD` | Secret | Certificate password |
| `IOS_PROVISIONING_PROFILE_BASE64` | Secret | Base64-encoded `.mobileprovision` profile |
| `IOS_TEAM_ID` | Secret | Apple Developer Team ID |
| `IOS_PROVISIONING_PROFILE_SPECIFIER` | Secret | Provisioning profile name |
| `IOS_EXPORT_METHOD` | Variable | Export method; defaults to `app-store-connect` |
| `IOS_SIGNING_IDENTITY` | Variable | Signing identity; defaults to `Apple Distribution` |

Without Apple signing secrets, the IPA is unsigned. It must be signed with a tool such as Sideloadly or AltStore before a normal iPhone can install it. Never commit keystores, certificates, provisioning profiles, or passwords; the `.gitignore` excludes common signing files and `.env*` files. The workflow decodes secrets only on the runner.

---

## Privacy and local data

MooTube stores your data in browser storage. Nothing is sent to MooTube servers because there are none.

| Key | Storage | What it holds |
| --- | --- | --- |
| `mootube.library.v1` | `localStorage` | Watch Later, liked IDs, queue (up to 100), history (up to 80 entries with title, channel, progress, duration, timestamp), video metadata, imported playlists (up to 60, up to 500 items each), autoplay preference |
| `mootube.customization.v1` | `localStorage` | Studio settings (theme, accent, wallpaper, layout, fonts, navigation, topics, player, custom image/font references) and saved themes (up to 60) |
| `mootube.subscribedChannels.v1` | `localStorage` | Channel names marked with the local Subscribe button on watch pages |
| `mootube.google.clientId.v1` | `localStorage` | Google OAuth Client ID entered in the setup dialog |
| `mootube.google.apiKey.v1` | `localStorage` | YouTube Data API key entered in the setup dialog |
| `mootube.google.session.v1` | `sessionStorage` | Google OAuth access token, expiry, profile (channel name, avatar, channel ID, playlist IDs), and granted scope |
| `mootube.liveCache.v1` | `sessionStorage` | Cached live lookup candidates per channel ID with timestamps |

Additional notes:

- The Google access token is kept for the browser session, expires automatically (one hour by default), and is revoked on sign-out when Google's token client supports it.
- Clearing site data or using a private window removes local data. Import/export in Studio backs up customization only; library data stays in the browser unless you clear it.
- Custom wallpaper images and custom font URLs are user-supplied. A wallpaper upload is stored as a data URL in the customization state; very large images may exceed local storage limits.
- Network requests go to YouTube and Google for playback, thumbnails, sign-in, and API data (for example `youtube.com`, `ytimg.com`, `google.com`, `googleapis.com`, `gstatic.com`, and `googleusercontent.com` for some avatars), plus any custom font or wallpaper URL you provide.
- There are no MooTube analytics, tracking pixels, ad scripts, or third-party tag managers. The only runtime scripts MooTube loads are the YouTube IFrame API and Google Identity Services, both on the policy allowlist.
- YouTube / Google receive standard request data (IP address, browser headers, cookies set by their own domains) when their resources load. Their handling of that data is governed by their own policies, not by MooTube.

---

## Architecture and project structure

### Technology stack

| Layer | Choice |
| --- | --- |
| UI | React 19, TypeScript 7 (strict), Lucide React icons |
| Build | Vite 8 with `@vitejs/plugin-react`, relative `base: './'` |
| Fonts | Fontsource variable fonts bundled locally (Manrope, Outfit, Plus Jakarta Sans, Space Grotesk, JetBrains Mono) and Instrument Serif |
| Routing | Hash-based custom router (`src/lib/router.ts`) built on `useSyncExternalStore` |
| State | React Context providers: `CustomizationProvider`, `GoogleProvider`, `LibraryProvider` |
| YouTube playback | Official YouTube IFrame Player API |
| YouTube data | YouTube Data API v3 over `fetch`, authenticated by API key or OAuth bearer token |
| Google auth | Google Identity Services token client (browser popup flow) |
| Mobile | Capacitor 8 (Android and iOS native projects) |
| Assets | Sharp + `@capacitor/assets` for generated icons and splash screens |
| CI | GitHub Actions (Android APK, iOS IPA, optional release) |

### Directory tree

```text
.
├── .github/
│   └── workflows/
│       └── build-mobile.yml       # Android APK + iOS IPA + optional Release workflow
├── android/                       # Capacitor Android project (Gradle, SDK 36, min SDK 24)
├── assets/                        # Source icons, splashes, SVGs (generated + sources)
├── ios/                           # Capacitor iOS project (Xcode, SPM, asset catalogs)
├── public/                        # Static web icons and favicon
├── scripts/
│   ├── mobile-assets.mjs          # Generates brand icon/splash assets with Sharp
│   └── verify-no-ads.mjs          # Automated MOOTUBE_NO_ADS_POLICY checker
├── src/
│   ├── components/                # Reusable UI: Player, YouTubeComments, GoogleModals, cards, nav, etc.
│   ├── data/
│   │   └── catalog.ts             # Curated videos, collections, categories, live entries, search helpers
│   ├── lib/
│   │   ├── customization.tsx      # Studio settings, presets, sanitization, storage, import/export
│   │   ├── display.ts             # Compact numbers, deterministic stats fallback, channel metadata
│   │   ├── google.tsx             # GoogleProvider: Client ID, API key, OAuth session, write access
│   │   ├── googleApi.ts           # youtubeRequest helper, error mapping, profile fetch
│   │   ├── googleAuth.ts          # Google Identity Services loader, scopes, token flow, error mapping
│   │   ├── library.tsx            # LibraryProvider: Watch Later, queue, history, liked, playlists
│   │   ├── noAdsPolicy.ts         # MOOTUBE_NO_ADS_POLICY constant and policy copy
│   │   ├── playback.ts            # "Play with sound after navigation" intent flag
│   │   ├── playlistImport.ts      # YouTube playlist listing and video fetching (500 item cap)
│   │   ├── router.ts              # Hash router, route parsing, path helpers
│   │   ├── toast.ts               # Window event toast helper
│   │   ├── youtube.ts             # Link parsing, IFrame API loader, URL/time/format helpers
│   │   └── youtubeData.ts         # Video details, comments, posting, rating, live lookup + cache
│   ├── pages/                     # Home, Discover, Trending, Subscriptions, Search, Watch, Library,
│   │                              # Playlists, Playlist, You, Studio, About
│   ├── App.tsx                    # Layout, route switch, footer, global shortcuts, toast, modals
│   ├── main.tsx                   # Entry point and font/CSS imports
│   ├── styles.css                 # Base design system and responsive layout
│   ├── theme.css                  # Theme tokens, customizations, comments/live/setup styles
│   ├── customize.css              # Studio-specific styles
│   └── vite-env.d.ts              # Vite env typing
├── capacitor.config.ts            # Capacitor configuration
├── index.html                     # HTML shell, meta tags, favicon links
├── package.json / package-lock.json
├── tsconfig.json
├── vite.config.ts
├── MOOTUBE_NO_ADS_POLICY.md       # Permanent no-ads policy
├── LICENSE                        # MIT license
└── README.md                      # This document
```

### How the pieces fit together

- **Routing:** `src/lib/router.ts` parses `window.location.hash` into a typed `Route` snapshot. `App.tsx` chooses the page component, handles fetch errors and history, or falls back to Home.
- **State providers:** `CustomizationProvider` wraps everything and applies CSS custom properties, theme class, fonts, wallpaper, and favicon. `GoogleProvider` holds the optional Google credentials and session. `LibraryProvider` owns all local library data and keeps it in sync across tabs with the `storage` event.
- **Watch flow:** `WatchPage` resolves the video ID (catalog entry, saved metadata, or imported playlist item), mounts `Player` (IFrame API), fetches Data API details when read auth exists, and mounts `YouTubeComments` for the current video or active live broadcast. Progress saves at most every three seconds and on pause/unmount. Ending a video advances the queue, then the playlist, then suggestions if autoplay is on.
- **Player:** `Player.tsx` loads the IFrame API, creates and destroys the player when the video ID changes, resets internal state, maps player errors to readable panels, and handles keyboard shortcuts, seek buttons, speed, volume, loop, fullscreen, theater, and focus modes.
- **Live lookup:** `youtubeData.findChannelLives` calls `search.list`, deduplicates and validates 11-character IDs, and stores candidates in a memory map plus session storage. `pickLiveCandidate` chooses the best match for the catalog entry. `WatchPage` triggers it manually and automatically on embed errors, then swaps `activeVideoId`.
- **Comments/likes:** `YouTubeComments` gates on available read auth, loads pages on sort/refresh/video change, and exposes post/reply forms only when `hasWriteAccess` is true. `WatchPage` handles the Like button, preferring real YouTube rating when write access exists and falling back to local library likes otherwise.
- **No-ads policy:** `MOOTUBE_NO_ADS_POLICY` in `src/lib/noAdsPolicy.ts` supplies About-page copy, `MOOTUBE_NO_ADS_POLICY.md` holds the long-form rules, and `scripts/verify-no-ads.mjs` enforces them at source, dependency, dist, and native levels.

### Catalog and live data

`src/data/catalog.ts` is the single source for curated videos and collections. Each live entry has:

```ts
{
  id: '4t4AQ15yj1M',
  title: 'lofi hip hop radio 📚',
  channel: 'Lofi Girl',
  live: true,
  channelId: 'UCSJ4gkVC6NrvII8umztf0Ow',
  liveMatch: ['lofi hip hop', 'lofi radio', 'christmas lofi', 'cozy winter'],
  // ...
}
```

To add a live entry, include the channel's real `UC…` channel ID and a few title hints. The video ID should be a current or recent broadcast so the first paint plays something real; Refresh live will correct it if the channel has rotated. Catalog entries, live IDs, and featured channel lists may need periodic maintenance as videos and streams change on YouTube.

---

## Development scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start Vite dev server (`--host 0.0.0.0`) |
| `npm run build` | No-ads verify → `tsc --noEmit` → Vite production build → no-ads verify with `--dist` |
| `npm run preview` | Preview the `dist/` build (`--host 0.0.0.0`) |
| `npm run verify:no-ads` | Run the source/dependency/native/policy no-ads check |
| `npm run mobile:sync` | Build web app and `cap sync` both native projects |
| `npm run android:sync` | Build web app and sync Android |
| `npm run ios:sync` | Build web app and sync iOS |
| `npm run android:apk` | Android sync + `./gradlew assembleDebug` |
| `npm run android:open` | Open the Android project in Android Studio (`cap open android`) |
| `npm run ios:open` | Open the iOS project in Xcode (`cap open ios`) |

---

## No-ads policy enforcement

The policy lives in two places:

- [`MOOTUBE_NO_ADS_POLICY.md`](MOOTUBE_NO_ADS_POLICY.md) — the complete permanent policy.
- [`src/lib/noAdsPolicy.ts`](src/lib/noAdsPolicy.ts) — the `MOOTUBE_NO_ADS_POLICY` constant read by `src/pages/About.tsx`.

[`scripts/verify-no-ads.mjs`](scripts/verify-no-ads.mjs) checks the repository and exits non-zero on failure. It runs:

- in `npm run verify:no-ads`,
- at the start of `npm run build`,
- at the end of `npm run build` with `--dist` to scan the built bundle,
- in both the Android and iOS CI jobs before building.

It fails when it finds:

- advertising, tracking, analytics, or tag-manager packages in `package.json` or `package-lock.json`;
- advertising or tracking hosts in web or native code;
- ad SDK names, ad slot markup, ad unit/config/switch identifiers, ad placement component names, sponsored-content fields, or video-ad insertion / ad-blocking claims;
- runtime script sources outside the allowlist (`https://www.youtube.com/iframe_api` and `https://accounts.google.com/gsi/client`);
- Android permissions outside `android.permission.INTERNET`, iOS tracking keys, or ad SDK packages in native projects;
- missing policy files, missing promise text, a missing About page, or a missing YouTube provider ad disclosure.

If you add a new integration or native permission, review the policy first. Do not weaken the checker or the policy to fit a feature; find an ad-free implementation instead.

---

## Deployment checklist

1. `npm ci`
2. Set `VITE_GOOGLE_CLIENT_ID` and/or `VITE_YOUTUBE_API_KEY` if you want those features available by default.
3. `npm run build` — this runs the no-ads checks and TypeScript check.
4. Deploy the `dist/` folder to any static host.
5. Add your deployed origin to the Google OAuth client's Authorized JavaScript origins and API key website restrictions.
6. Verify playback in a normal browser. Shared, cloud, or signed-out browsers may trigger YouTube's sign-in / “not a bot” check (embed errors 101 or 150).
7. For mobile builds, run the **Build MooTube mobile apps** workflow and download the APK/IPA artifacts, or add signing secrets for release builds.

---

## Known limitations and troubleshooting

| Symptom | Likely cause | What to do |
| --- | --- | --- |
| “YouTube blocked this video here” / error 101 or 150 | Creator disabled embedding, or YouTube wants sign-in / bot verification in a shared or cloud browser | Try in your own browser, open it on YouTube, or pick another video. Refresh live can find a new broadcast if it moved. |
| Live page says unavailable or ended | Channel rotated to a new broadcast, or embedding is blocked | Press **Refresh live** with a Data API key or write-enabled Google session, or open it on YouTube. |
| “Add a YouTube API key…” or comments setup gate | No API key and no write-enabled session | Open **Google setup**, save a restricted API key, and/or turn on YouTube likes & comments. |
| “YouTube rejected the API key” | Key invalid, restricted to the wrong API, or the wrong website restriction | Check the key in Google setup and restrict it to YouTube Data API v3 for this site's origin. |
| “The YouTube Data API v3 is not enabled…” | API not enabled in the Google Cloud project | Enable it and wait a minute. |
| Daily API limit used up | Default 10,000-unit quota reached | Wait until midnight Pacific time, or use another API key / Client ID. |
| Comments cannot post | Session has only read-only scope, OAuth consent not completed, or you are not a test user while the app is in Testing | Press **Turn on YouTube likes & comments** and grant the write permission. Add test users in Google Cloud while testing. |
| “Google rejected this Client ID or site origin” | Missing your site origin under Authorized JavaScript origins | Add the exact origin (scheme + host + port) in Google Cloud and retry. |
| Popup blocked during Google sign-in | Browser blocked the Google popup | Allow popups for the site and retry. |
| Playlist import returns nothing | Account has no user playlists, or the Liked list is empty/private | Create a playlist on YouTube and refresh; check that you added the correct test user. |
| Only part of a playlist imported | MooTube caps each import at 500 playable items; private/deleted items are skipped | Import again to refresh the copy, or use the playlist on YouTube for more than 500 items. |
| Live lookup does not appear for a pasted link | Pasted links do not include a channel ID or live title hints | Use the catalog live entries, or add a catalog entry with `channelId` and `liveMatch`. |
| Unsigned IPA will not install on iPhone | It has no Apple signing | Sign it with Sideloadly/AltStore, or add Apple signing secrets to the workflow. |
| Google sign-in or API calls fail in the Android/iOS WebView | Origin/referrer restrictions or WebView Google sign-in limits | Use the site origin allowed in Google Cloud, and test in a normal browser first. Some Google OAuth flows may require a Custom Tab / system browser setup depending on platform policy. |

There is no automated unit test suite yet. The required automated checks are the no-ads verifier, strict TypeScript check, and production build. Browser testing is manual, and Google OAuth / real Data API reads and writes need your own Google Cloud credentials to test end to end.

---

## License

MooTube is released under the **MIT License**. See [`LICENSE`](LICENSE).

```text
MIT License · Copyright (c) 2026 ThatNoisy
```

You may use, copy, modify, merge, publish, distribute, sublicense, and sell copies of the software, subject to the conditions in the license. The software is provided “as is”, without warranty.

---

## Credits and disclaimers

- Built with [React](https://react.dev/), [Vite](https://vite.dev/), [TypeScript](https://www.typescriptlang.org/), and [Capacitor](https://capacitorjs.com/).
- Icons by [Lucide](https://lucide.dev/).
- Fonts bundled through [Fontsource](https://fontsource.org/): Manrope, Outfit, Plus Jakarta Sans, Space Grotesk, JetBrains Mono, and Instrument Serif.
- Video playback and data come from [YouTube](https://www.youtube.com/) through its official embedded player and Data API v3. All videos, thumbnails, comments, channel names, and other YouTube content belong to their respective creators and rights holders.
- MooTube is not affiliated with YouTube, Google LLC, or any creator featured in the catalog. YouTube is a trademark of Google LLC.
- The MooTube name, cow mascot artwork, and Studio themes are part of this project. Third-party dependencies remain under their own licenses.

<div align="center">

**MooTube — just videos, discovery, customization, and no ads from us. Always.**

</div>
