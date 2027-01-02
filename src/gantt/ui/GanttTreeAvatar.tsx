import { useState } from 'react';
import type { GanttThemeTokens } from '../types/theme';

interface GanttTreeAvatarProps {
  name?: string;
  avatarUrl?: string;
  size?: string;
  color: string;
  completed: boolean;
  diameter: number;
  theme: GanttThemeTokens;
}

function getInitials(name?: string): string {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/** Compact assignee avatar with optional completion check and task size pill overlay. */
export function GanttTreeAvatar({
  name,
  avatarUrl,
  size,
  color,
  completed,
  diameter,
  theme,
}: GanttTreeAvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const showImage = Boolean(avatarUrl) && !imgFailed;
  const ringBorder = completed ? '#10b981' : theme.borderStrong;

  return (
    <div
      title={name ? `${name}${size ? ` · ${size}` : ''}` : size}
      style={{
        position: 'relative',
        width: `${diameter}px`,
        height: `${diameter}px`,
        flexShrink: 0,
      }}
    >
      <div
        style={{
          width: '100%',
          height: '100%',
          borderRadius: '50%',
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: showImage ? theme.bgSubtle : color,
          color: '#ffffff',
          fontSize: `${Math.max(9, Math.round(diameter * 0.36))}px`,
          fontWeight: 800,
          letterSpacing: '0.02em',
          border: `1.5px solid ${ringBorder}`,
          boxSizing: 'border-box',
        }}
      >
        {showImage ? (
          <img
            src={avatarUrl}
            alt={name || 'Assignee'}
            onError={() => setImgFailed(true)}
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />
        ) : (
          getInitials(name)
        )}
      </div>

      {completed && (
        <span
          aria-label="Completed"
          style={{
            position: 'absolute',
            top: '-3px',
            right: '-3px',
            width: '14px',
            height: '14px',
            borderRadius: '50%',
            background: '#10b981',
            border: `1.5px solid ${theme.bg}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxSizing: 'border-box',
          }}
        >
          <svg width="8" height="8" viewBox="0 0 12 12" fill="none" aria-hidden="true">
            <path d="M2.2 6.4L4.8 9L9.8 3.2" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      )}

      {size && (
        <span
          style={{
            position: 'absolute',
            bottom: '-3px',
            left: '-4px',
            minWidth: '16px',
            height: '13px',
            padding: '0 3px',
            borderRadius: '999px',
            background: theme.isDark ? '#0f172a' : '#ffffff',
            color: completed ? '#059669' : color,
            border: `1px solid ${completed ? '#10b981' : theme.borderStrong}`,
            fontSize: '8px',
            fontWeight: 800,
            lineHeight: '11px',
            textAlign: 'center',
            boxSizing: 'border-box',
            letterSpacing: '0.02em',
          }}
        >
          {size}
        </span>
      )}
    </div>
  );
}
