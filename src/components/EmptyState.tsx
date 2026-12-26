import type { ReactNode } from 'react';
import { useCustomization } from '../lib/customization';
import { MooMark } from './MooIcons';

interface EmptyStateProps {
  title: string;
  text: string;
  action?: ReactNode;
  icon?: ReactNode;
  compact?: boolean;
}

export function EmptyState({ title, text, action, icon, compact = false }: EmptyStateProps) {
  const { settings } = useCustomization();
  return (
    <div className={`empty-state${compact ? ' is-compact' : ''}`}>
      <div className="empty-icon">
        {icon ?? <MooMark variant={settings.appIcon} size={compact ? 44 : 64} />}
      </div>
      <h3>{title}</h3>
      <p>{text}</p>
      {action ? <div className="empty-action">{action}</div> : null}
    </div>
  );
}
