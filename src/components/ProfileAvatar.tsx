import { useEffect, useState } from 'react';

interface ProfileAvatarProps {
  profile: { title: string; avatar: string };
  size?: 'sm' | 'md' | 'lg';
}

export function ProfileAvatar({ profile, size = 'md' }: ProfileAvatarProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [profile.avatar]);

  const initial = profile.title.trim().charAt(0).toUpperCase() || 'G';

  return (
    <span className={`profile-avatar avatar-${size}`} aria-hidden="true">
      {profile.avatar && !failed ? (
        <img
          src={profile.avatar}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
        />
      ) : (
        initial
      )}
    </span>
  );
}
