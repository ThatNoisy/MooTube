import type { ReactNode } from 'react';
import {
  Box,
  CassetteTape,
  Clapperboard,
  Clock3,
  Compass,
  Film,
  Flame,
  Gamepad2,
  GraduationCap,
  Headphones,
  Heart,
  History as HistoryIcon,
  House,
  Keyboard,
  LayoutGrid,
  ListMusic,
  ListVideo,
  MessagesSquare,
  MonitorPlay,
  Music2,
  Radio,
  UserRound,
} from 'lucide-react';
import type { NavId, TopicId } from '../lib/customization';

export function NavIcon({ id, size = 19 }: { id: NavId; size?: number }): ReactNode {
  switch (id) {
    case 'home':
      return <House size={size} />;
    case 'discover':
      return <Compass size={size} />;
    case 'trending':
      return <Flame size={size} />;
    case 'subscriptions':
      return <MonitorPlay size={size} />;
    case 'history':
      return <HistoryIcon size={size} />;
    case 'playlists':
      return <ListMusic size={size} />;
    case 'liked':
      return <Heart size={size} />;
    case 'watch-later':
      return <Clock3 size={size} />;
    case 'queue':
      return <ListVideo size={size} />;
    case 'you':
      return <UserRound size={size} />;
    case 'shortcuts':
      return <Keyboard size={size} />;
    default:
      return <LayoutGrid size={size} />;
  }
}

export function TopicIcon({ id, size = 15 }: { id: TopicId; size?: number }): ReactNode {
  switch (id) {
    case 'all':
      return <LayoutGrid size={size} />;
    case 'focus':
      return <Headphones size={size} />;
    case 'music':
      return <Music2 size={size} />;
    case 'film':
      return <Clapperboard size={size} />;
    case 'learn':
      return <GraduationCap size={size} />;
    case 'talks':
      return <MessagesSquare size={size} />;
    case 'nostalgia':
      return <CassetteTape size={size} />;
    case 'live':
      return <Radio size={size} />;
    case 'trailers':
      return <Film size={size} />;
    case 'open':
      return <Box size={size} />;
    case 'retro':
      return <Gamepad2 size={size} />;
    default:
      return <LayoutGrid size={size} />;
  }
}
