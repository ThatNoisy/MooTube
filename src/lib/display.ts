export function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

export function compactNumber(value: number): string {
  if (value >= 1_000_000) {
    const short = (value / 1_000_000).toFixed(1).replace(/\.0$/, '');
    return `${short}M`;
  }
  if (value >= 1_000) {
    const short = value >= 100_000 ? Math.round(value / 1_000) : Math.round(value / 100) / 10;
    return `${String(short).replace(/\.0$/, '')}K`;
  }
  return String(Math.max(0, Math.round(value)));
}

export interface VideoStats {
  views: string;
  age: string;
  viewsCount: number;
  likes: number;
}

export function videoStats(video: { id: string; live?: boolean }): VideoStats {
  const viewSeed = hashString(`${video.id}:views`);
  const ageSeed = hashString(`${video.id}:age`);
  const viewsCount = 48_000 + (viewSeed % 9_600_000);
  const likes = Math.round((viewsCount * 0.036) / 100) * 100;

  if (video.live) {
    const watching = 2_000 + (viewSeed % 38_000);
    return { views: `${compactNumber(watching)} watching`, age: 'Live now', viewsCount, likes };
  }

  const days = 1 + (ageSeed % 46);
  let age: string;
  if (days === 1) age = '1 day ago';
  else if (days < 7) age = `${days} days ago`;
  else if (days < 14) age = '1 week ago';
  else if (days < 30) age = `${Math.floor(days / 7)} weeks ago`;
  else if (days < 60) age = '1 month ago';
  else age = '2 months ago';

  return { views: `${compactNumber(viewsCount)} views`, age, viewsCount, likes };
}

export function channelMeta(name: string): {
  initials: string;
  hue: number;
  gradient: string;
  subscribers: string;
} {
  const clean = name.replace(/\(.*?\)/g, '').replace(/[–—-].*$/, '').trim() || name;
  const words = clean.split(/\s+/).filter(Boolean);
  const initials =
    words.length === 0
      ? 'M'
      : words.length === 1
        ? words[0].slice(0, 2).toUpperCase()
        : `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
  const hue = hashString(name) % 360;
  const subSeed = hashString(`${name}:subs`);
  const subscribers = compactNumber(9_000 + (subSeed % 3_200_000));
  return {
    initials,
    hue,
    gradient: `linear-gradient(140deg, hsl(${hue} 82% 72%), hsl(${(hue + 48) % 360} 72% 52%))`,
    subscribers: `${subscribers} subscribers`,
  };
}
