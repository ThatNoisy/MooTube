# MOOTUBE_NO_ADS_POLICY

**Permanent product policy for MooTube.** This policy is in force for every version of MooTube. A future change may only make it stricter. It must never become looser.

> MooTube is built for people who just want to watch videos. No advertisements. No sponsored interruptions. No hidden ad placements. Just videos, discovery, and customization. Always.

This is the permanent brand promise. It is shown in the MooTube About page at `#/about`.

## 1. Absolute advertising prohibition

MooTube must never:

- Display banner advertisements.
- Insert video advertisements.
- Play pre-roll, mid-roll, or post-roll ads.
- Display pop-up or overlay advertisements.
- Insert sponsored videos or paid placements.
- Add affiliate advertising.
- Show disguised advertisements in recommendations.
- Sell promotional placement to creators or businesses.
- Introduce advertising through future updates.

There must be no advertising system, advertising SDK, ad network integration, or advertising revenue infrastructure in MooTube.

## 2. Third-party video providers

MooTube may support YouTube, PeerTube, and other video providers. Each provider's advertising policy and playback limits must be respected.

- Never claim that YouTube playback is ad-free when it uses the official YouTube player.
- Never bypass, manipulate, or block advertisements in third-party players.
- Never misrepresent a third-party provider's advertising behavior.
- Clearly identify when a provider controls its own playback.
- Prefer video sources that give genuinely ad-free playback.
- If a provider cannot meet MooTube's ad-free viewing expectation, state that limit plainly and offer another supported source where possible.

Today MooTube plays YouTube videos in the official YouTube embedded player. YouTube controls that player. It may show its own ads inside the video. MooTube does not block, skip, or change YouTube ads. The watch page (`src/pages/Watch.tsx`) and the About page (`src/pages/About.tsx`) both state this.

The no-ads promise covers MooTube's own pages, menus, recommendations, Studio, and player controls. It does not claim that a third-party player has no ads.

## 3. Protection in the codebase

The policy is kept in two places:

- This document, `MOOTUBE_NO_ADS_POLICY.md`.
- `src/lib/noAdsPolicy.ts`, which exports `MOOTUBE_NO_ADS_POLICY`. The About page reads its text from there.

Automated enforcement lives in `scripts/verify-no-ads.mjs`. It runs on every source check, build, and release:

- `npm run verify:no-ads` checks the source, dependencies, native projects, and policy files.
- `npm run build` runs the check before the TypeScript check, then runs it again with `--dist` to scan the built bundle.
- `.github/workflows/build-mobile.yml` runs the check in the Android and iOS jobs before it builds the apps.

The check must fail on:

- Advertising or tracking packages in `package.json` or `package-lock.json`.
- Ad network hosts, ad scripts, tag managers, or tracking hosts in web or native code.
- Ad slot markup, ad unit IDs, ad placement components, sponsored-content fields, video-ad insertion code, or ad-blocking claims about provider ads.
- Script sources outside the short allowlist of known, declared integrations (the YouTube IFrame API and Google Identity Services).
- Ad or tracking permissions and SDKs in the Android and iOS projects, such as `AD_ID`, `NSUserTrackingUsageDescription`, `SKAdNetworkItems`, or ad SDK packages.
- A missing policy document, missing policy constant, missing About page, missing exact brand promise, or missing YouTube ad disclosure.

No ad-related SDK dependencies, advertising scripts, advertising API integrations, sponsored-content database fields, ad placement components, ad injection functionality, advertising permissions, or remote configuration that can enable advertisements are allowed.

## 4. Future development rules

Every new feature must obey this policy. If a feature request introduces advertisements, reject that implementation and find an ad-free alternative. Administrators, developers, plugins, providers, and remote configuration must never be able to turn advertising on in MooTube without changing this policy first.

## 5. Revenue without advertisements

If MooTube adds ways to support the project, they must be optional and free of ads. Possible options:

- Voluntary donations.
- Optional supporter memberships.
- Optional cosmetic customization.
- Voluntary creator support.

Core video discovery and watching must not depend on paying. Never add a mandatory subscription to remove advertisements. There are no advertisements to remove.

## 6. Testing and verification before every release

Before every release:

- Scan dependencies for advertising SDKs.
- Inspect third-party integrations.
- Check every page for advertising placements.
- Verify that no sponsored recommendations appear.
- Verify that no advertisements are inserted into MooTube-controlled playback.
- Check that updates have not added advertising functionality.

Run `npm run verify:no-ads` and make sure `npm run build` completes. Both run the automated check; a failure blocks the release.

## 7. Final requirement

Never trade MooTube's no-advertising promise for revenue, convenience, partnerships, or growth. If a technical limit prevents an ad-free experience, say so plainly instead of making a false promise.
