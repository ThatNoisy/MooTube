import { channelMeta } from '../lib/display';

interface ChannelAvatarProps {
  name: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

export function ChannelAvatar({ name, size = 'sm', className = '' }: ChannelAvatarProps) {
  const meta = channelMeta(name);
  return (
    <span
      className={`channel-avatar channel-avatar-${size} ${className}`.trim()}
      style={{ background: meta.gradient }}
      aria-hidden="true"
    >
      {meta.initials}
    </span>
  );
}
