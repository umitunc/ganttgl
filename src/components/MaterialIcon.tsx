import React from 'react';

export interface MaterialIconProps {
  name: string;
  size?: number;
  filled?: boolean;
  weight?: number;
  color?: string;
  style?: React.CSSProperties;
  className?: string;
  title?: string;
}

/** Lightweight Google Material Symbols Outlined icon component for the web portal. */
export const MaterialIcon: React.FC<MaterialIconProps> = ({
  name,
  size = 16,
  filled = false,
  weight = 500,
  color,
  style,
  className,
  title,
}) => (
  <span
    className={className ? `material-symbols-outlined ${className}` : 'material-symbols-outlined'}
    title={title}
    aria-hidden={title ? undefined : 'true'}
    style={{
      fontFamily: '"Material Symbols Outlined"',
      fontWeight: 'normal',
      fontStyle: 'normal',
      fontSize: size,
      lineHeight: 1,
      letterSpacing: 'normal',
      textTransform: 'none',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      whiteSpace: 'nowrap',
      direction: 'ltr',
      fontFeatureSettings: '"liga"',
      fontVariationSettings: `'FILL' ${filled ? 1 : 0}, 'wght' ${weight}, 'GRAD' 0, 'opsz' ${Math.max(20, Math.min(48, size))}`,
      width: size,
      height: size,
      overflow: 'hidden',
      flexShrink: 0,
      userSelect: 'none',
      color,
      ...style,
    }}
  >
    {name}
  </span>
);
