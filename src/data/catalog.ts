export type CategoryId = 'focus' | 'music' | 'learn' | 'film' | 'talk' | 'nostalgia';

export interface Category {
  id: CategoryId;
  label: string;
  accent: string;
}

export const CATEGORIES: Category[] = [
  { id: 'focus', label: 'Focus', accent: '#C8F56A' },
  { id: 'music', label: 'Music', accent: '#F5C46B' },
  { id: 'learn', label: 'Learn', accent: '#8FD8F2' },
  { id: 'film', label: 'Film', accent: '#F1A99A' },
  { id: 'talk', label: 'Talks', accent: '#C0ACF5' },
  { id: 'nostalgia', label: 'Nostalgia', accent: '#F3DE8A' },
];

export const CATEGORY_BY_ID = Object.fromEntries(CATEGORIES.map((category) => [category.id, category])) as Record<
  CategoryId,
  Category
>;

export function isCategoryId(value: string | null): value is CategoryId {
  return value !== null && value in CATEGORY_BY_ID;
}

export interface Video {
  id: string;
  title: string;
  channel: string;
  category: CategoryId;
  collectionId: string;
  live?: boolean;
  /* For live items: the channel and title hints used to find the current broadcast. */
  channelId?: string;
  liveMatch?: string[];
  duration?: number;
  tags: string[];
}

export interface Collection {
  id: string;
  index: number;
  title: string;
  description: string;
  category: CategoryId;
  accent: string;
  videos: Video[];
}

interface RawVideo {
  id: string;
  title: string;
  channel: string;
  live?: boolean;
  channelId?: string;
  liveMatch?: string[];
  tags?: string[];
}

interface RawCollection {
  id: string;
  title: string;
  description: string;
  category: CategoryId;
  accent: string;
  videos: RawVideo[];
}

const RAW_COLLECTIONS: RawCollection[] = [
  {
    id: 'flow',
    title: 'Lofi & flow',
    description: 'Long, easy plays for deep work, soft mornings, and late-night tabs.',
    category: 'focus',
    accent: '#C8F56A',
    videos: [
      {
        id: '4t4AQ15yj1M',
        title: 'lofi hip hop radio 📚',
        channel: 'Lofi Girl',
        live: true,
        channelId: 'UCSJ4gkVC6NrvII8umztf0Ow',
        liveMatch: ['lofi hip hop', 'lofi radio', 'christmas lofi', 'cozy winter'],
        tags: ['lofi', 'study', 'relax', 'beats', 'live', 'radio', 'chill'],
      },
      {
        id: '4xDzrJKXOOY',
        title: 'synthwave radio 🌌',
        channel: 'Lofi Girl',
        live: true,
        channelId: 'UCSJ4gkVC6NrvII8umztf0Ow',
        liveMatch: ['synthwave'],
        tags: ['synthwave', 'chill', 'game', 'live', 'radio', 'retro'],
      },
      {
        id: 'fNk_zzaMoSs',
        title: 'Vectors — Essence of linear algebra, Chapter 1',
        channel: '3Blue1Brown',
        tags: ['math', 'linear algebra', 'vectors', 'study', 'animation'],
      },
      {
        id: 'WUvTyaaNkzM',
        title: 'The essence of calculus',
        channel: '3Blue1Brown',
        tags: ['math', 'calculus', 'derivatives', 'study', 'animation'],
      },
      {
        id: '5MgBikgcWnY',
        title: 'The first 20 hours: how to learn anything',
        channel: 'TEDx Talks',
        tags: ['learning', 'skills', 'practice', 'talk', 'how to'],
      },
    ],
  },
  {
    id: 'anthems',
    title: 'Anthems on repeat',
    description: 'The songs you already know every word to. Press play and lose the next hour.',
    category: 'music',
    accent: '#F5C46B',
    videos: [
      {
        id: 'dQw4w9WgXcQ',
        title: 'Never Gonna Give You Up',
        channel: 'Rick Astley',
        tags: ['rickroll', '80s', 'classic', 'pop', 'dance'],
      },
      {
        id: 'djV11Xbc914',
        title: 'Take On Me',
        channel: 'a-ha',
        tags: ['80s', 'synthpop', 'classic', 'new wave'],
      },
      {
        id: 'fJ9rUzIMcZQ',
        title: 'Bohemian Rhapsody',
        channel: 'Queen',
        tags: ['rock', 'classic', '70s', 'ballad'],
      },
      {
        id: 'FTQbiNvZqaY',
        title: 'Africa',
        channel: 'Toto',
        tags: ['80s', 'rock', 'classic', 'soft rock'],
      },
      {
        id: '5NV6Rdv1a3I',
        title: 'Get Lucky',
        channel: 'Daft Punk ft. Pharrell Williams',
        tags: ['funk', 'dance', 'electronic', 'disco'],
      },
      {
        id: '4NRXx6U8ABQ',
        title: 'Blinding Lights',
        channel: 'The Weeknd',
        tags: ['synth', 'pop', '80s', 'night drive'],
      },
      {
        id: '8UVNT4wvIGY',
        title: 'Somebody That I Used to Know',
        channel: 'Gotye ft. Kimbra',
        tags: ['indie', 'pop', '2010s', 'breakup'],
      },
      {
        id: 'OPf0YbXqDm0',
        title: 'Uptown Funk',
        channel: 'Mark Ronson ft. Bruno Mars',
        tags: ['funk', 'dance', 'pop', 'party'],
      },
      {
        id: 'hTWKbfoikeg',
        title: 'Smells Like Teen Spirit',
        channel: 'Nirvana',
        tags: ['grunge', 'rock', '90s', 'alternative'],
      },
      {
        id: '1w7OgIMMRc4',
        title: "Sweet Child O' Mine",
        channel: "Guns N' Roses",
        tags: ['rock', '80s', 'guitar', 'classic'],
      },
    ],
  },
  {
    id: 'curious',
    title: 'Curious minds',
    description: 'Big questions, short answers, and a few talks that stay with you.',
    category: 'learn',
    accent: '#8FD8F2',
    videos: [
      {
        id: 'h6fcK_fRYaI',
        title: 'The Egg — A Short Story',
        channel: 'Kurzgesagt – In a Nutshell',
        tags: ['animation', 'philosophy', 'short story', 'science', 'life'],
      },
      {
        id: '094y1Z2wpJg',
        title: 'The Simplest Math Problem No One Can Solve',
        channel: 'Veritasium',
        tags: ['math', 'collatz', 'conjecture', 'science', 'numbers'],
      },
      {
        id: 'iG9CE55wbtY',
        title: 'Do schools kill creativity?',
        channel: 'TED',
        tags: ['education', 'creativity', 'talk', 'school', 'ideas'],
      },
      {
        id: 'arj7oStGLkU',
        title: 'Inside the Mind of a Master Procrastinator',
        channel: 'TED',
        tags: ['procrastination', 'productivity', 'talk', 'funny', 'habits'],
      },
      {
        id: 'UF8uR6Z6KLc',
        title: "Steve Jobs' 2005 Stanford Commencement Address",
        channel: 'Stanford',
        tags: ['speech', 'career', 'inspiration', 'graduation', 'life'],
      },
    ],
  },
  {
    id: 'cinema',
    title: 'Short films, big feelings',
    description: 'Award-winning open-source shorts. Big feelings, zero tickets.',
    category: 'film',
    accent: '#F1A99A',
    videos: [
      {
        id: 'aqz-KE-bpKQ',
        title: 'Big Buck Bunny',
        channel: 'Blender',
        tags: ['animation', 'short film', 'open source', 'funny', '4k'],
      },
      {
        id: 'eRsGyueVLvQ',
        title: 'Sintel',
        channel: 'Blender Foundation',
        tags: ['animation', 'fantasy', 'short film', 'dragon', 'open movie'],
      },
      {
        id: 'WhWc3b3KhnY',
        title: 'Spring',
        channel: 'Blender Studio',
        tags: ['animation', 'nature', 'short film', 'open movie', 'beautiful'],
      },
      {
        id: 'R6MlUcmOul8',
        title: 'Tears of Steel',
        channel: 'Blender',
        tags: ['sci-fi', 'vfx', 'short film', 'robot', 'open movie'],
      },
      {
        id: 'Y-rmzh0PI3c',
        title: 'Cosmos Laundromat: First Cycle',
        channel: 'Blender',
        tags: ['animation', 'surreal', 'short film', 'open movie'],
      },
    ],
  },
  {
    id: 'bigscreen',
    title: 'Movie night',
    description: 'Trailers that still give you goosebumps. Volume up.',
    category: 'film',
    accent: '#F1A99A',
    videos: [
      {
        id: 'TcMBFSGVi1c',
        title: 'Avengers: Endgame — Official Trailer',
        channel: 'Marvel Entertainment',
        tags: ['trailer', 'superhero', 'marvel', 'blockbuster'],
      },
      {
        id: 'Way9Dexny3w',
        title: 'Dune: Part Two — Official Trailer',
        channel: 'Warner Bros.',
        tags: ['trailer', 'sci-fi', 'desert', 'epic'],
      },
      {
        id: 'uYPbbksJxIg',
        title: 'Oppenheimer — New Trailer',
        channel: 'Universal Pictures',
        tags: ['trailer', 'history', 'drama', 'nolan'],
      },
      {
        id: 'pBk4NYhWNMM',
        title: 'Barbie — Main Trailer',
        channel: 'Warner Bros.',
        tags: ['trailer', 'comedy', 'pink', 'pop'],
      },
      {
        id: 'cqGjhVJWtEg',
        title: 'Spider-Man: Across the Spider-Verse — Official Trailer',
        channel: 'Sony Pictures Entertainment',
        tags: ['trailer', 'animation', 'superhero', 'spider-man'],
      },
      {
        id: 'mqqft2x_Aa4',
        title: 'The Batman — Main Trailer',
        channel: 'Warner Bros.',
        tags: ['trailer', 'superhero', 'dc', 'detective'],
      },
      {
        id: 'zSWdZVtXT7E',
        title: 'Interstellar — Official Trailer',
        channel: 'Warner Bros. UK & Ireland',
        tags: ['trailer', 'space', 'sci-fi', 'nolan'],
      },
      {
        id: 'wxN1T1uxQ2g',
        title: 'Everything Everywhere All at Once — Official Trailer',
        channel: 'A24',
        tags: ['trailer', 'multiverse', 'indie', 'a24'],
      },
      {
        id: 'hEJnMQG9ev8',
        title: 'Mad Max: Fury Road — Main Trailer',
        channel: 'Warner Bros.',
        tags: ['trailer', 'action', 'post-apocalyptic', 'chase'],
      },
    ],
  },
  {
    id: 'talks',
    title: 'Ideas worth stealing',
    description: 'Ideas worth keeping from the best stages on the internet.',
    category: 'talk',
    accent: '#C0ACF5',
    videos: [
      {
        id: 'iCvmsMzlF7o',
        title: 'The Power of Vulnerability',
        channel: 'TED',
        tags: ['brene brown', 'psychology', 'connection', 'talk', 'feelings'],
      },
      {
        id: 'qp0HIF3SfI4',
        title: 'How Great Leaders Inspire Action',
        channel: 'TED',
        tags: ['simon sinek', 'leadership', 'business', 'why', 'talk'],
      },
      {
        id: 'R1vskiVDwl4',
        title: '10 Ways to Have a Better Conversation',
        channel: 'TED',
        tags: ['celeste headlee', 'communication', 'listening', 'talk', 'advice'],
      },
      {
        id: 'Ks-_Mh1QhMc',
        title: 'Your Body Language May Shape Who You Are',
        channel: 'TED',
        tags: ['amy cuddy', 'body language', 'confidence', 'psychology', 'talk'],
      },
      {
        id: 'eIho2S0ZahI',
        title: 'How to Speak So That People Want to Listen',
        channel: 'TED',
        tags: ['julian treasure', 'speaking', 'voice', 'communication', 'talk'],
      },
      {
        id: 'H14bBuluwB8',
        title: 'Grit: The Power of Passion and Perseverance',
        channel: 'TED',
        tags: ['angela lee duckworth', 'grit', 'success', 'education', 'talk'],
      },
      {
        id: 'fLJsdqxnZb0',
        title: 'The Happy Secret to Better Work',
        channel: 'TED',
        tags: ['shawn achor', 'happiness', 'work', 'psychology', 'funny'],
      },
    ],
  },
  {
    id: 'throwback',
    title: 'Throwback internet',
    description: 'The early internet called. It wants its weird little legends back.',
    category: 'nostalgia',
    accent: '#F3DE8A',
    videos: [
      {
        id: 'jNQXAC9IVRw',
        title: 'Me at the zoo',
        channel: 'jawed',
        tags: ['first youtube video', 'zoo', 'elephants', 'classic', '2005'],
      },
      {
        id: 'dMH0bHeiRNg',
        title: 'Evolution of Dance',
        channel: 'Judson Laipply',
        tags: ['dance', 'classic', '2006', 'funny', 'viral'],
      },
      {
        id: 'J---aiyznGQ',
        title: 'Keyboard Cat!',
        channel: 'Keyboard Cat!',
        tags: ['cat', 'keyboard', 'funny', 'classic', 'viral'],
      },
      {
        id: 'txqiwrbYGrs',
        title: 'David After Dentist',
        channel: 'booba1234',
        tags: ['funny', 'kids', 'classic', 'viral', '2009'],
      },
      {
        id: 'OQSNhk5ICTI',
        title: 'Double Rainbow',
        channel: 'Yosemitebear62',
        tags: ['rainbow', 'yosemite', 'classic', 'viral', 'nature'],
      },
      {
        id: 'nGeKSiCQkPw',
        title: 'Ultimate Dog Tease',
        channel: 'Talking Animals',
        tags: ['dog', 'funny', 'talking', 'classic', 'viral'],
      },
      {
        id: 'qybUFnY7Y8w',
        title: 'This Too Shall Pass — Rube Goldberg Machine',
        channel: 'OK Go',
        tags: ['music', 'rube goldberg', 'machine', 'classic', 'creative'],
      },
      {
        id: 'MtN1YnoL46Q',
        title: 'The Duck Song',
        channel: 'forrestfire101',
        tags: ['duck', 'funny', 'song', 'classic', 'animation'],
      },
      {
        id: 'EwTZ2xpQwpA',
        title: 'Chocolate Rain',
        channel: 'Tay Zonday',
        tags: ['song', 'meme', 'classic', 'viral', '2007'],
      },
    ],
  },
  {
    id: 'pop',
    title: 'Loud and proud',
    description: 'Bright, unapologetic anthems that ran the decade.',
    category: 'music',
    accent: '#F5C46B',
    videos: [
      {
        id: 'JGwWNGJdvx8',
        title: 'Shape of You',
        channel: 'Ed Sheeran',
        tags: ['pop', 'dance', '2010s', 'hit'],
      },
      {
        id: 'DyDfgMOUjCI',
        title: 'bad guy',
        channel: 'Billie Eilish',
        tags: ['pop', 'electropop', '2019', 'dark'],
      },
      {
        id: 'kJQP7kiw5Fk',
        title: 'Despacito',
        channel: 'Luis Fonsi ft. Daddy Yankee',
        tags: ['latin', 'reggaeton', 'pop', 'summer'],
      },
      {
        id: '9bZkp7q19f0',
        title: 'GANGNAM STYLE',
        channel: 'PSY',
        tags: ['k-pop', 'dance', 'viral', 'funny', '2012'],
      },
      {
        id: 'CevxZvSJLk8',
        title: 'Roar',
        channel: 'Katy Perry',
        tags: ['pop', 'empowerment', '2010s', 'hit'],
      },
      {
        id: 'hT_nvWreIhg',
        title: 'Counting Stars',
        channel: 'OneRepublic',
        tags: ['pop rock', '2010s', 'anthem', 'hit'],
      },
      {
        id: 'YykjpeuMNEk',
        title: 'Hymn for the Weekend',
        channel: 'Coldplay',
        tags: ['pop', 'dream pop', '2010s', 'colorful'],
      },
      {
        id: '09R8_2nJtjg',
        title: 'Sugar',
        channel: 'Maroon 5',
        tags: ['pop', 'wedding', '2010s', 'dance'],
      },
      {
        id: 'RBumgq5yVrA',
        title: 'Let Her Go',
        channel: 'Passenger',
        tags: ['indie folk', 'acoustic', '2010s', 'sad'],
      },
      {
        id: 'btPJPFnesV4',
        title: 'Eye of the Tiger',
        channel: 'Survivor',
        tags: ['rock', '80s', 'workout', 'motivation', 'classic'],
      },
      {
        id: 'L_jWHffIx5E',
        title: 'All Star',
        channel: 'Smash Mouth',
        tags: ['rock', '90s', 'meme', 'shrek', 'pop'],
      },
      {
        id: '60ItHLz5WEA',
        title: 'Faded',
        channel: 'Alan Walker',
        tags: ['electronic', 'edm', '2010s', 'chill'],
      },
    ],
  },
];

const KNOWN_DURATIONS: Record<string, number> = {
  fNk_zzaMoSs: 592,
  arj7oStGLkU: 844,
  'aqz-KE-bpKQ': 635,
  dQw4w9WgXcQ: 213,
  TcMBFSGVi1c: 145,
  fJ9rUzIMcZQ: 359,
  '094y1Z2wpJg': 1330,
  h6fcK_fRYaI: 474,
  WhWc3b3KhnY: 464,
  fLJsdqxnZb0: 741,
  '60ItHLz5WEA': 212,
  iG9CE55wbtY: 1164,
  eRsGyueVLvQ: 888,
  djV11Xbc914: 226,
  Way9Dexny3w: 195,
  '5MgBikgcWnY': 1167,
  '4NRXx6U8ABQ': 260,
  '5NV6Rdv1a3I': 369,
  FTQbiNvZqaY: 295,
  JGwWNGJdvx8: 263,
  kJQP7kiw5Fk: 282,
  '9bZkp7q19f0': 253,
  L_jWHffIx5E: 239,
  jNQXAC9IVRw: 19,
  MtN1YnoL46Q: 191,
  hTWKbfoikeg: 301,
  '1w7OgIMMRc4': 303,
  iCvmsMzlF7o: 1219,
  qp0HIF3SfI4: 1080,
  'Ks-_Mh1QhMc': 1262,
  eIho2S0ZahI: 598,
  H14bBuluwB8: 372,
  R1vskiVDwl4: 705,
  UF8uR6Z6KLc: 904,
};

const ALL_VIDEOS: Video[] = [];

export const COLLECTIONS: Collection[] = RAW_COLLECTIONS.map((raw, index) => {
  const videos: Video[] = raw.videos.map((video) => {
    const built: Video = {
      id: video.id,
      title: video.title,
      channel: video.channel,
      category: raw.category,
      collectionId: raw.id,
      live: video.live,
      channelId: video.channelId,
      liveMatch: video.liveMatch,
      duration: KNOWN_DURATIONS[video.id],
      tags: [
        video.title,
        video.channel,
        raw.title,
        CATEGORY_BY_ID[raw.category].label,
        ...(video.tags ?? []),
      ],
    };
    ALL_VIDEOS.push(built);
    return built;
  });

  return {
    id: raw.id,
    index: index + 1,
    title: raw.title,
    description: raw.description,
    category: raw.category,
    accent: raw.accent,
    videos,
  };
});

export const VIDEOS: Video[] = ALL_VIDEOS;

export const VIDEO_BY_ID = new Map(VIDEOS.map((video) => [video.id, video]));

export const COLLECTION_BY_ID = new Map(COLLECTIONS.map((collection) => [collection.id, collection]));

export function getCatalogVideo(id: string): Video | undefined {
  return VIDEO_BY_ID.get(id);
}

export function getCollection(id: string): Collection | undefined {
  return COLLECTION_BY_ID.get(id);
}

export function searchCatalog(query: string): Video[] {
  const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return [];

  const phrase = tokens.join(' ');
  const scored: Array<{ video: Video; score: number; order: number }> = [];

  VIDEOS.forEach((video, order) => {
    const title = video.title.toLowerCase();
    const channel = video.channel.toLowerCase();
    const haystack = `${title} ${channel} ${video.tags.join(' ')}`.toLowerCase();
    if (!tokens.every((token) => haystack.includes(token))) return;

    let score = 0;
    if (title === phrase) score += 20;
    if (title.startsWith(phrase)) score += 10;
    if (title.includes(phrase)) score += 6;
    if (channel.includes(phrase)) score += 4;
    if (tokens.every((token) => title.includes(token))) score += 3;
    scored.push({ video, score, order });
  });

  scored.sort((a, b) => b.score - a.score || a.order - b.order);
  return scored.map((entry) => entry.video);
}

export function getSuggestions(
  video: { id: string; collectionId?: string },
  excludeIds: string[] = [],
  limit = 6,
): Video[] {
  const exclude = new Set([video.id, ...excludeIds]);
  const collection = video.collectionId ? getCollection(video.collectionId) : undefined;
  const local = collection ? collection.videos.filter((item) => !exclude.has(item.id)) : [];
  const localIds = new Set(local.map((item) => item.id));
  const rest = VIDEOS.filter((item) => !exclude.has(item.id) && !localIds.has(item.id));
  return [...local, ...rest].slice(0, limit);
}

export const QUICK_VIDEO_IDS = ['4t4AQ15yj1M', 'aqz-KE-bpKQ', 'arj7oStGLkU'];

export const QUICK_VIDEOS: Video[] = QUICK_VIDEO_IDS.map((id) => VIDEO_BY_ID.get(id)).filter(
  (video): video is Video => video !== undefined,
);
