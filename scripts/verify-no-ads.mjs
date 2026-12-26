#!/usr/bin/env node
/**
 * MOOTUBE_NO_ADS_POLICY — automated enforcement.
 *
 * Use it before every build and release:
 *   node scripts/verify-no-ads.mjs           # source, dependencies, native projects, policy files
 *   node scripts/verify-no-ads.mjs --dist    # also scan the built bundle in dist/
 *
 * The check exits with code 1 when it finds an advertising SDK, an ad or tracking host,
 * ad slot markup, ad placement code, sponsored-content fields, ad permissions, a script
 * that is not on the short integration allowlist, or a missing policy promise.
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';

const ROOT = process.cwd();
const SCAN_DIST = process.argv.includes('--dist');

const PROMISE =
  'MooTube is built for people who just want to watch videos. No advertisements. No sponsored interruptions. No hidden ad placements. Just videos, discovery, and customization. Always.';

const POLICY_DOC = 'MOOTUBE_NO_ADS_POLICY.md';
const POLICY_SOURCE = 'src/lib/noAdsPolicy.ts';
const ABOUT_PAGE = 'src/pages/About.tsx';
const WATCH_PAGE = 'src/pages/Watch.tsx';

const TEXT_EXTENSIONS = new Set([
  '.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.css', '.html', '.htm',
  '.json', '.svg', '.txt', '.xml', '.plist', '.gradle', '.java', '.kt',
  '.swift', '.m', '.h', '.pbxproj', '.webmanifest', '.properties',
]);

const TEXT_RULES = [
  {
    label: 'an advertising or tracking host',
    re: /googlesyndication\.com|googleadservices\.com|adservice\.google\.|doubleclick\.net|amazon-adsystem\.com|adnxs\.com|appnexus\.com|prebid\.org|pubmatic\.com|rubiconproject\.com|criteo\.(?:com|net)|casalemedia\.com|bidswitch\.net|openx\.net|outbrain\.com|taboola\.com|mgid\.com|revcontent\.com|popads\.net|popcash\.net|hilltopads\.|adcash\.com|buysellads\.com|adsterra\.|propellerads\.|carbonads\.(?:com|net)|ezoic\.(?:com|net)|media\.net\b|google-analytics\.com|googletagmanager\.com|googletagservices\.com|connect\.facebook\.net|fbevents\.js|hotjar\.com|mixpanel\.com|segment\.(?:io|com)|fullstory\.com|clarity\.ms|amplitude\.com|posthog\.com|scorecardresearch\.com|quantserve\.com/i,
  },
  {
    label: 'an advertising SDK name',
    re: /\b(?:applovin|ironsource|unityads|vungle|chartboost|mopub|adcolony|inmobi|tapjoy|pangle|mintegral|smaato|adsense|admob|adsterra|propellerads)\b/i,
  },
  {
    label: 'a Google ad tag or slot',
    re: /\b(?:adsbygoogle|googletag|data-ad-client|data-ad-slot|data-ad-format|data-ad-unit|data-ad-test|data-ad-layout-key)\b/i,
  },
  {
    label: 'an ad unit, ad config, or ad switch identifier',
    re: /\b(?:adUnit(?:Id)?|adSlot(?:Id)?|adClient|adNetwork|adMob|adSdk|adServer|adConfig|adsConfig|adsEnabled|enableAds?|showAds?|allowAds?|enableAdvertising|remoteAds?|adRemoteConfig|adFeatureFlag)\b/i,
  },
  {
    label: 'an ad placement component or sponsored field',
    re: /\b(?:AdBanner|BannerAd|AdOverlay|AdPopup|AdModal|AdPlacement|AdComponent|AdContainer|NativeAd|RewardedAd|InterstitialAd|SponsoredCard|SponsoredVideo|SponsoredContent|SponsoredPlacement|SponsoredRecommendation|PaidPlacement|AffiliateLink|AffiliateCard|AffiliateWidget|isSponsored|sponsoredBy|affiliateUrl|affiliateId|advertiserId|campaignId|sponsorId|adCampaign)\b/i,
  },
  {
    label: 'video-ad insertion or ad-blocking code',
    re: /\b(?:pre-?roll|mid-?roll|post-?roll|prerollAds?|midrollAds?|postrollAds?|injectAds?|insertAds?|skipAds?|blockAds?|adBlock(?:er|ing)?|adBypass|bypassAds?)\b/i,
  },
  {
    label: 'a native ad SDK or tracking permission',
    re: /com\.google\.android\.gms\.ads|com\.applovin|com\.ironsource|com\.unity3d\.ads|com\.vungle|com\.chartboost|com\.mopub|com\.adcolony|com\.inmobi|io\.startapp|com\.startapp|com\.tapjoy|com\.facebook\.ads|com\.google\.android\.ump|GADApplicationIdentifier|SKAdNetworkItems|NSUserTrackingUsageDescription|google_mobile_ads|app_tracking_transparency/i,
  },
  {
    label: 'a claim that MooTube blocks or removes provider ads',
    re: /\b(?:blocks?|blocked|blocking|removes?|removed|removing|skips?|skipped|skipping|bypass(?:es|ed|ing)?|stops?|stopped|prevents?)\s+(?:all\s+)?(?:youtube\s+)?ads?\b/i,
  },
];

/* Runtime scripts are limited to these known, declared integrations. Add a source here
   only after a policy review that confirms the provider is honest about its own ads. */
const ALLOWED_SCRIPT_SOURCES = new Set([
  'https://www.youtube.com/iframe_api',
  'https://accounts.google.com/gsi/client',
]);

/* Android permissions MooTube needs. Video playback needs the network only. */
const ALLOWED_ANDROID_PERMISSIONS = new Set(['android.permission.INTERNET']);

const AD_PACKAGE_TOKENS = new Set([
  'ad', 'ads', 'advert', 'adverts', 'advertising', 'advertisement', 'advertisements',
  'advertiser', 'advertisers', 'adsense', 'admob', 'adserver', 'adnetwork', 'adtech',
  'adwords', 'adx', 'adview', 'adcolony', 'applovin', 'ironsource', 'unityads', 'vungle',
  'chartboost', 'mopub', 'inmobi', 'startapp', 'tapjoy', 'pangle', 'mintegral', 'smaato',
  'appnexus', 'prebid', 'criteo', 'pubmatic', 'rubicon', 'outbrain', 'taboola', 'ezoic',
  'carbonads', 'mediavine', 'adthrive', 'raptive', 'adsterra', 'propellerads', 'popads',
  'sponsor', 'sponsors', 'sponsored', 'sponsorship', 'affiliate', 'affiliates', 'affiliation',
  'doubleclick', 'adsbygoogle', 'googletag', 'googletagmanager', 'adservices', 'adservice',
  'adclick', 'adware', 'adblock',
]);

const AD_PACKAGE_PHRASES = [
  'audience-network', 'facebook-audience', 'google-mobile-ads', 'google-ads', 'ads-google',
  'ads-consent', 'mobile-ads', 'ad-sdk', 'ads-sdk', 'ad-network', 'ad-units', 'ad-mob',
  'app-lovin', 'iron-source', 'unity-ads', 'google-ad', 'ads-medaition',
];

const failures = [];
const results = [];

function fail(section, message) {
  failures.push({ section, message });
}

function check(section, fn) {
  const before = failures.length;
  try {
    fn();
  } catch (error) {
    fail(section, `check crashed: ${error instanceof Error ? error.message : String(error)}`);
  }
  results.push({ section, ok: failures.length === before });
}

function read(relPath) {
  const abs = join(ROOT, relPath);
  if (!existsSync(abs) || !statSync(abs).isFile()) return null;
  return readFileSync(abs, 'utf8');
}

function walk(relDir, skip = []) {
  const abs = join(ROOT, relDir);
  if (!existsSync(abs) || !statSync(abs).isDirectory()) return [];
  const out = [];
  for (const entry of readdirSync(abs, { withFileTypes: true })) {
    const rel = `${relDir}/${entry.name}`;
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules' || entry.name === '.git') continue;
      if (skip.some((frag) => rel === frag || rel.startsWith(`${frag}/`))) continue;
      out.push(...walk(rel, skip));
    } else if (entry.isFile()) {
      out.push(rel);
    }
  }
  return out;
}

function isTextFile(relPath) {
  return TEXT_EXTENSIONS.has(extname(relPath).toLowerCase());
}

function lineOf(text, index) {
  return text.slice(0, index).split('\n').length;
}

function scanText(section, relPath, text) {
  for (const rule of TEXT_RULES) {
    const match = rule.re.exec(text);
    if (!match) continue;
    const snippet = match[0].replace(/\s+/g, ' ').slice(0, 64);
    fail(section, `${relPath}:${lineOf(text, match.index)} uses ${rule.label} (“${snippet}”).`);
  }
}

/* ---------- package name heuristics ---------- */

function packageNameFromLockKey(key) {
  const marker = 'node_modules/';
  const index = key.lastIndexOf(marker);
  return index >= 0 ? key.slice(index + marker.length) : key;
}

function packageTokens(name) {
  const clean = name.startsWith('@') ? name.slice(1) : name;
  return clean.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
}

function isAdPackage(name) {
  const lower = name.toLowerCase();
  if (AD_PACKAGE_PHRASES.some((phrase) => lower.includes(phrase))) return true;
  return packageTokens(name).some((token) => AD_PACKAGE_TOKENS.has(token));
}

/* ---------- self-test: prove that the detectors work ---------- */

function runSelfTest() {
  const textSamplesThatMustFail = [
    'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js',
    '<ins class="adsbygoogle" data-ad-client="ca-pub-1" data-ad-slot="2"></ins>',
    'const adUnitId = "ca-app-pub-1";',
    'const SponsoredVideo = () => null;',
    'const preroll = true;',
    'https://www.googletagmanager.com/gtm.js',
    'com.google.android.gms.ads.MobileAds',
    'NSUserTrackingUsageDescription',
    'MooTube blocks all YouTube ads.',
  ];
  const textSamplesThatMustPass = [
    'No ads from MooTube. Ever.',
    'MooTube does not block, skip, or change YouTube ads.',
    'Videos are embedded from YouTube, which may show its own ads inside the player.',
    'display: block;',
    'loadYouTubeAPI()',
    'StudioPromo',
    'A YouTube but better than those cows.',
  ];
  const packagesThatMustFail = [
    '@capacitor-community/admob',
    'react-native-google-mobile-ads',
    'prebid.js',
    'video.js-contrib-ads',
    '@scope/ad-sdk',
  ];
  const packagesThatMustPass = [
    'react',
    'react-dom',
    '@capacitor/assets',
    '@fontsource-variable/manrope',
    'lucide-react',
    'sharp',
  ];

  for (const sample of textSamplesThatMustFail) {
    if (!TEXT_RULES.some((rule) => rule.re.test(sample))) {
      fail('self-test', `The text detector missed “${sample}”.`);
    }
  }
  for (const sample of textSamplesThatMustPass) {
    for (const rule of TEXT_RULES) {
      if (rule.re.test(sample)) {
        fail('self-test', `The text detector wrongly flagged “${sample}” as ${rule.label}.`);
      }
    }
  }
  for (const name of packagesThatMustFail) {
    if (!isAdPackage(name)) fail('self-test', `The package detector missed “${name}”.`);
  }
  for (const name of packagesThatMustPass) {
    if (isAdPackage(name)) fail('self-test', `The package detector wrongly flagged “${name}”.`);
  }
}

/* ---------- policy files ---------- */

function checkPolicyFiles() {
  const policyDoc = read(POLICY_DOC);
  if (!policyDoc) {
    fail('policy files', `${POLICY_DOC} is missing.`);
  } else {
    if (!policyDoc.includes('MOOTUBE_NO_ADS_POLICY')) {
      fail('policy files', `${POLICY_DOC} must name the policy MOOTUBE_NO_ADS_POLICY.`);
    }
    if (!policyDoc.includes(PROMISE)) {
      fail('policy files', `${POLICY_DOC} must contain the exact brand promise.`);
    }
  }

  const policySource = read(POLICY_SOURCE);
  if (!policySource) {
    fail('policy files', `${POLICY_SOURCE} is missing.`);
  } else {
    if (!/export\s+const\s+MOOTUBE_NO_ADS_POLICY\b/.test(policySource)) {
      fail('policy files', `${POLICY_SOURCE} must export MOOTUBE_NO_ADS_POLICY.`);
    }
    if (!policySource.includes(PROMISE)) {
      fail('policy files', `${POLICY_SOURCE} must contain the exact brand promise.`);
    }
    if (!/YouTube controls that player/i.test(policySource) || !/may show its own ads/i.test(policySource)) {
      fail('policy files', `${POLICY_SOURCE} must state that YouTube controls its player and may show its own ads.`);
    }
  }

  const aboutPage = read(ABOUT_PAGE);
  if (!aboutPage) {
    fail('policy files', `${ABOUT_PAGE} is missing.`);
  } else {
    if (!aboutPage.includes('MOOTUBE_NO_ADS_POLICY')) {
      fail('policy files', `${ABOUT_PAGE} must show the policy from ${POLICY_SOURCE}.`);
    }
    if (!/\.promise\b/.test(aboutPage)) {
      fail('policy files', `${ABOUT_PAGE} must show the brand promise text.`);
    }
    if (!/providers/.test(aboutPage)) {
      fail('policy files', `${ABOUT_PAGE} must show the third-party provider notice.`);
    }
  }

  const app = read('src/App.tsx');
  if (!app || !app.includes('AboutPage')) {
    fail('policy files', 'The About page is not mounted in src/App.tsx.');
  }
  const router = read('src/lib/router.ts');
  if (!router || !router.includes("'about'")) {
    fail('policy files', "The #/about route is missing in src/lib/router.ts.");
  }

  const watchPage = read(WATCH_PAGE);
  if (!watchPage || !/Ads shown inside the video/i.test(watchPage)) {
    fail('policy files', `${WATCH_PAGE} must disclose that ads inside YouTube videos come from YouTube.`);
  }
}

/* ---------- dependencies ---------- */

function checkDependencies() {
  const raw = read('package.json');
  if (!raw) {
    fail('dependencies', 'package.json is missing.');
    return;
  }
  let pkg;
  try {
    pkg = JSON.parse(raw);
  } catch (error) {
    fail('dependencies', `package.json is not valid JSON: ${error instanceof Error ? error.message : error}`);
    return;
  }

  const groups = ['dependencies', 'devDependencies', 'optionalDependencies', 'peerDependencies'];
  for (const group of groups) {
    for (const name of Object.keys(pkg[group] ?? {})) {
      if (isAdPackage(name)) {
        fail('dependencies', `package.json lists the ad-related package “${name}” in ${group}.`);
      }
    }
  }

  const lockRaw = read('package-lock.json');
  if (lockRaw) {
    try {
      const lock = JSON.parse(lockRaw);
      const names = new Set();
      for (const key of Object.keys(lock.packages ?? {})) {
        if (!key) continue;
        names.add(packageNameFromLockKey(key));
      }
      for (const name of names) {
        if (isAdPackage(name)) {
          fail('dependencies', `package-lock.json contains the ad-related package “${name}”.`);
        }
      }
    } catch (error) {
      fail('dependencies', `package-lock.json is not valid JSON: ${error instanceof Error ? error.message : error}`);
    }
  }
}

/* ---------- source, web files, and script allowlist ---------- */

function checkWebSource() {
  const sourceFiles = walk('src').filter(isTextFile);
  for (const rel of sourceFiles) {
    const text = read(rel);
    if (text) scanText('source and web files', rel, text);
  }

  const publicFiles = walk('public').filter(isTextFile);
  for (const rel of publicFiles) {
    const text = read(rel);
    if (text) scanText('source and web files', rel, text);
  }

  const configText = read('capacitor.config.ts');
  if (!configText) {
    fail('source and web files', 'capacitor.config.ts is missing.');
  } else {
    scanText('source and web files', 'capacitor.config.ts', configText);
  }

  const indexHtml = read('index.html');
  if (!indexHtml) {
    fail('source and web files', 'index.html is missing.');
  } else {
    scanText('source and web files', 'index.html', indexHtml);
    for (const match of indexHtml.matchAll(/<script\b[^>]*\bsrc\s*=\s*["']([^"']+)["'][^>]*>/gi)) {
      const src = match[1];
      if (/^(?:https?:)?\/\//i.test(src) && !ALLOWED_SCRIPT_SOURCES.has(src)) {
        fail('source and web files', `index.html loads a script from an unlisted source: ${src}`);
      }
    }
  }

  const scriptSources = new Set();
  for (const rel of sourceFiles) {
    const text = read(rel);
    if (!text) continue;
    for (const match of text.matchAll(/script\.src\s*=\s*(['"`])([^'"`]+)\1/g)) {
      scriptSources.add(match[2]);
    }
    for (const match of text.matchAll(/\b[A-Z][A-Z0-9_]*SRC\s*=\s*(['"`])([^'"`]+)\1/g)) {
      scriptSources.add(match[2]);
    }
  }
  for (const src of scriptSources) {
    if (/^(?:https?:)?\/\//i.test(src) && !ALLOWED_SCRIPT_SOURCES.has(src)) {
      fail('source and web files', `Source code loads a script from an unlisted source: ${src}`);
    }
  }
}

/* ---------- Android and iOS projects ---------- */

function checkNativeProjects() {
  const manifest = read('android/app/src/main/AndroidManifest.xml');
  if (!manifest) {
    fail('native projects', 'android/app/src/main/AndroidManifest.xml is missing.');
  } else {
    for (const match of manifest.matchAll(/<uses-permission[^>]*android:name="([^"]+)"[^>]*>/g)) {
      const permission = match[1];
      if (!ALLOWED_ANDROID_PERMISSIONS.has(permission)) {
        fail('native projects', `AndroidManifest.xml requests an unexpected permission: ${permission}`);
      }
    }
  }

  const androidSkip = [
    '.gradle',
    'android/.gradle',
    'android/build',
    'android/app/build',
    'android/capacitor-cordova-android-plugins/build',
    'android/app/src/main/assets/public',
  ];
  for (const rel of walk('android', androidSkip).filter(isTextFile)) {
    const text = read(rel);
    if (text) scanText('native projects', rel, text);
  }

  const iosSkip = ['ios/App/build', 'ios/App/App/public', 'ios/Pods'];
  for (const rel of walk('ios', iosSkip).filter(isTextFile)) {
    const text = read(rel);
    if (text) scanText('native projects', rel, text);
  }

  const plugins = read('android/app/src/main/assets/capacitor.plugins.json');
  if (plugins) {
    let names = [];
    try {
      names = JSON.parse(plugins);
    } catch {
      names = [];
    }
    if (Array.isArray(names)) {
      for (const name of names) {
        const value = typeof name === 'string' ? name : String(name?.name ?? name?.id ?? '');
        if (value && isAdPackage(value)) {
          fail('native projects', `capacitor.plugins.json lists an ad-related plugin: ${value}`);
        }
      }
    }
  }
}

/* ---------- built bundle ---------- */

function checkDist() {
  const distIndex = read('dist/index.html');
  if (!distIndex) {
    fail('production bundle', 'dist/index.html is missing. Run npm run build first.');
    return;
  }

  scanText('production bundle', 'dist/index.html', distIndex);
  for (const match of distIndex.matchAll(/<script\b[^>]*\bsrc\s*=\s*["']([^"']+)["'][^>]*>/gi)) {
    const src = match[1];
    if (/^(?:https?:)?\/\//i.test(src)) {
      fail('production bundle', `dist/index.html loads an external script: ${src}`);
    }
  }

  let bundleText = '';
  for (const rel of walk('dist').filter(isTextFile)) {
    const text = read(rel);
    if (!text) continue;
    scanText('production bundle', rel, text);
    if (rel.endsWith('.js')) bundleText += `${text}\n`;
  }

  if (!bundleText.includes(PROMISE)) {
    fail('production bundle', 'The built JavaScript does not contain the exact MooTube brand promise.');
  }
  if (!/Ads shown inside the video/i.test(bundleText)) {
    fail('production bundle', 'The built JavaScript is missing the YouTube ad disclosure.');
  }
  if (!bundleText.includes('MOOTUBE_NO_ADS_POLICY')) {
    fail('production bundle', 'The built JavaScript does not contain the policy identifier.');
  }
}

/* ---------- run ---------- */

check('self-test', runSelfTest);
check('policy files', checkPolicyFiles);
check('dependencies', checkDependencies);
check('source and web files', checkWebSource);
check('native projects', checkNativeProjects);
if (SCAN_DIST) check('production bundle', checkDist);

console.log('MOOTUBE_NO_ADS_POLICY — automated check');
for (const result of results) {
  console.log(`  ${result.ok ? 'PASS' : 'FAIL'}  ${result.section}`);
}

if (failures.length > 0) {
  console.log('');
  console.log(`Found ${failures.length} problem${failures.length === 1 ? '' : 's'}:`);
  for (const item of failures) {
    console.log(`  - [${item.section}] ${item.message}`);
  }
  console.log('');
  console.log('The no-ads policy check failed. Remove the ad-related item before building or releasing MooTube.');
  process.exit(1);
}

console.log('');
console.log(
  SCAN_DIST
    ? 'OK: source, dependencies, native projects, and the built bundle follow MOOTUBE_NO_ADS_POLICY.'
    : 'OK: source, dependencies, and native projects follow MOOTUBE_NO_ADS_POLICY. Run with --dist to check the built bundle.',
);
