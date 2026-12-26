import { mkdir, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const OUT = 'assets';

const cow = `
  <path d="M19 17c-3-5-8-7-12-6 1 5 4 9 9 11" fill="#f4f2ff" stroke="#17132b" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
  <path d="M37 17c3-5 8-7 12-6-1 5-4 9-9 11" fill="#f4f2ff" stroke="#17132b" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
  <ellipse cx="9" cy="26" rx="7" ry="4.5" transform="rotate(-18 9 26)" fill="#f4f2ff" stroke="#17132b" stroke-width="3"/>
  <ellipse cx="47" cy="26" rx="7" ry="4.5" transform="rotate(18 47 26)" fill="#f4f2ff" stroke="#17132b" stroke-width="3"/>
  <path d="M15 25c0-9 6-14 13-14s13 5 13 14v9c0 8-6 13-13 13s-13-5-13-13v-9Z" fill="#f4f2ff" stroke="#17132b" stroke-width="3" stroke-linejoin="round"/>
  <path d="M36 17c4 0 7 3 7 7 0 3-2 5-5 5-2 0-4-2-5-4-1-3 0-6 3-8Z" fill="#7c5cf0" opacity="0.92"/>
  <path d="M15 22c2-5 6-6 9-4 2 1 2 4 0 5-2 2-6 2-9-1Z" fill="#7c5cf0" opacity="0.85"/>
  <circle cx="21.5" cy="29" r="2" fill="#17132b"/>
  <circle cx="33.5" cy="29" r="2" fill="#17132b"/>
  <rect x="19" y="34" width="17" height="10.5" rx="5.25" fill="#f0a9c8" stroke="#17132b" stroke-width="2.6"/>
  <circle cx="24.2" cy="39" r="1.3" fill="#17132b"/>
  <circle cx="30.8" cy="39" r="1.3" fill="#17132b"/>
  <circle cx="43" cy="43" r="11.5" fill="#17132b" stroke="#f4f2ff" stroke-width="2.6"/>
  <path d="M40 37.6 47.2 43 40 48.4Z" fill="#f4f2ff"/>
`;

const bgDefs = `
  <defs>
    <linearGradient id="bg" x1="0.05" y1="0" x2="0.95" y2="1">
      <stop offset="0" stop-color="#b7a4ff"/>
      <stop offset="0.48" stop-color="#8b5cf6"/>
      <stop offset="1" stop-color="#5a39d2"/>
    </linearGradient>
    <radialGradient id="shine" cx="0.5" cy="0.32" r="0.62">
      <stop offset="0" stop-color="#ffffff" stop-opacity="0.38"/>
      <stop offset="0.55" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient>
  </defs>
`;

const iconSolid = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
${bgDefs}
  <rect width="1024" height="1024" fill="url(#bg)"/>
  <rect width="1024" height="1024" fill="url(#shine)"/>
  <ellipse cx="512" cy="884" rx="300" ry="42" fill="#2a175e" opacity="0.32"/>
  <g transform="translate(156 138) scale(12.7)">${cow}</g>
</svg>`;

const iconForeground = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <g transform="translate(204 190) scale(11)">${cow}</g>
</svg>`;

const iconBackground = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
${bgDefs}
  <rect width="1024" height="1024" fill="url(#bg)"/>
  <rect width="1024" height="1024" fill="url(#shine)"/>
</svg>`;

const splash = `<svg xmlns="http://www.w3.org/2000/svg" width="2732" height="2732" viewBox="0 0 2732 2732">
  <defs>
    <radialGradient id="halo" cx="0.5" cy="0.36" r="0.58">
      <stop offset="0" stop-color="#6d4de0" stop-opacity="0.62"/>
      <stop offset="0.55" stop-color="#3b2a8a" stop-opacity="0.28"/>
      <stop offset="1" stop-color="#0b0a14" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="cornerA" cx="0.12" cy="0.08" r="0.5">
      <stop offset="0" stop-color="#8b5cf6" stop-opacity="0.3"/>
      <stop offset="1" stop-color="#8b5cf6" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="cornerB" cx="0.9" cy="0.94" r="0.5">
      <stop offset="0" stop-color="#6d4de0" stop-opacity="0.24"/>
      <stop offset="1" stop-color="#6d4de0" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="2732" height="2732" fill="#0b0a14"/>
  <rect width="2732" height="2732" fill="url(#cornerA)"/>
  <rect width="2732" height="2732" fill="url(#cornerB)"/>
  <rect width="2732" height="2732" fill="url(#halo)"/>
  <circle cx="1366" cy="1366" r="790" fill="none" stroke="#c4b5fd" stroke-opacity="0.14" stroke-width="4"/>
  <circle cx="1366" cy="1366" r="900" fill="none" stroke="#c4b5fd" stroke-opacity="0.07" stroke-width="3"/>
  <g transform="translate(526 526) scale(30)">${cow}</g>
</svg>`;

await mkdir(OUT, { recursive: true });
await mkdir('public', { recursive: true });
await writeFile(`${OUT}/icon.svg`, iconSolid);
await writeFile(`${OUT}/icon-foreground.svg`, iconForeground);
await writeFile(`${OUT}/splash.svg`, splash);

await sharp(Buffer.from(iconSolid)).png().toFile(`${OUT}/icon-only.png`);
await sharp(Buffer.from(iconForeground)).png().toFile(`${OUT}/icon-foreground.png`);
await sharp(Buffer.from(iconBackground)).png().toFile(`${OUT}/icon-background.png`);
await sharp(Buffer.from(splash)).png().toFile(`${OUT}/splash.png`);
await sharp(Buffer.from(splash)).png().toFile(`${OUT}/splash-dark.png`);
await sharp(Buffer.from(iconSolid)).resize(512, 512).png().toFile('public/app-icon-512.png');
await sharp(Buffer.from(iconSolid)).resize(180, 180).png().toFile('public/apple-touch-icon.png');

console.log('Mobile assets written to', OUT);
