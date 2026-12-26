import { useEffect } from 'react';
import type { GanttThemeTokens } from '../types/theme';
import { CloseIcon } from './GanttIcons';

interface GanttConfirmModalProps {
  open: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  cancelLabel: string;
  theme: GanttThemeTokens;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Accessible zero-dependency confirmation dialog for bulk Gantt layout changes. */
export function GanttConfirmModal({
  open,
  title,
  body,
  confirmLabel,
  cancelLabel,
  theme,
  onConfirm,
  onCancel,
}: GanttConfirmModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onCancel}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 120,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        background: 'rgba(2, 6, 23, 0.55)',
        backdropFilter: 'blur(4px)',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '400px',
          background: theme.popoverBg,
          border: `1px solid ${theme.borderStrong}`,
          borderRadius: '14px',
          boxShadow: theme.shadow,
          padding: '18px 20px',
          color: theme.text,
          fontFamily: theme.fontFamily,
          display: 'grid',
          gap: '14px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
          <h3 style={{ margin: 0, fontSize: '15.5px', fontWeight: 700 }}>{title}</h3>
          <button
            type="button"
            aria-label={cancelLabel}
            onClick={onCancel}
            style={{
              border: 'none',
              background: 'transparent',
              color: theme.textMuted,
              cursor: 'pointer',
              padding: '4px',
              display: 'inline-flex',
            }}
          >
            <CloseIcon />
          </button>
        </div>

        <p style={{ margin: 0, fontSize: '13.5px', lineHeight: 1.55, color: theme.textSecondary }}>{body}</p>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', paddingTop: '2px' }}>
          <button
            type="button"
            onClick={onCancel}
            style={{
              height: '32px',
              padding: '0 14px',
              borderRadius: '7px',
              border: `1px solid ${theme.borderStrong}`,
              background: 'transparent',
              color: theme.textSecondary,
              fontSize: '12.5px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            style={{
              height: '32px',
              padding: '0 14px',
              borderRadius: '7px',
              border: 'none',
              background: theme.accent,
              color: theme.isDark ? '#082f49' : '#ffffff',
              fontSize: '12.5px',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
