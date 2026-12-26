/**
 * MOOTUBE_NO_ADS_POLICY
 *
 * Permanent product policy for MooTube. The full policy is in MOOTUBE_NO_ADS_POLICY.md.
 * The About page shows this text. scripts/verify-no-ads.mjs checks that the policy,
 * the promise below, and the honest YouTube notice stay in place.
 *
 * Core rule: MooTube never shows ads of its own, and it never adds ad SDKs, ad
 * placements, sponsored cards, affiliate links, or remote switches for ads.
 */
export const MOOTUBE_NO_ADS_POLICY = {
  id: 'MOOTUBE_NO_ADS_POLICY',
  version: 1,
  title: 'MooTube no-ads policy',
  promise:
    'MooTube is built for people who just want to watch videos. No advertisements. No sponsored interruptions. No hidden ad placements. Just videos, discovery, and customization. Always.',
  never: [
    'No banner, overlay, pop-up, or pop-under advertisements.',
    'No video ads before, during, or after a video.',
    'No sponsored videos, paid placements, or disguised ads in recommendations.',
    'No affiliate advertising and no selling of promotional spots.',
    'No advertising system, ad SDK, ad network, or ad revenue setup.',
    'No setting, plugin, or remote switch can turn advertising on.',
  ],
  monetization: [
    'Watching and discovery never depend on paying.',
    'There is no paid plan, because there are no ads to remove.',
    'If support options arrive, they must be optional and ad-free: voluntary donations, optional supporter memberships, optional cosmetic extras, or voluntary creator support.',
  ],
  privacy: [
    'Your library, history, themes, and settings stay in this browser.',
    'MooTube has no servers for your data and no trackers of its own.',
    'Google sign-in is optional. It uses the official YouTube Data API. Playlist import asks for read-only access. Posting a like or comment asks for a separate write permission only when you choose.',
  ],
  providers: [
    {
      id: 'youtube',
      name: 'YouTube',
      playback: 'Videos play in the official YouTube embedded player.',
      adNotice:
        'YouTube controls that player. It may show its own ads inside the video. MooTube does not block, skip, or change YouTube ads.',
      limits:
        'Some videos do not allow embedding. YouTube may also ask you to sign in, or confirm you are not a bot, in shared or cloud browsers.',
    },
  ],
} as const;
