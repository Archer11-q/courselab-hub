import React from 'react'

export interface ReactStatusBadgeProps {
  label: string
  status: 'online' | 'syncing' | 'warning'
  count: number
  onPing?: () => void
}

export const ReactStatusBadge: React.FC<ReactStatusBadgeProps> = ({ label, status, count, onPing }) => {
  const palette = {
    online: { bg: '#ecfdf5', border: '#6ee7b7', text: '#047857', dot: '#10b981' },
    syncing: { bg: '#eff6ff', border: '#93c5fd', text: '#1d4ed8', dot: '#3b82f6' },
    warning: { bg: '#fffbeb', border: '#fcd34d', text: '#b45309', dot: '#f59e0b' },
  }[status]

  return (
    <button
      type="button"
      onClick={onPing}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        padding: '6px 12px',
        borderRadius: '999px',
        background: palette.bg,
        border: `1px solid ${palette.border}`,
        color: palette.text,
        fontSize: '12px',
        fontWeight: 600,
        cursor: 'pointer',
        fontFamily: 'system-ui, -apple-system, sans-serif',
      }}
      title="点击向 Vue 3 宿主派发 CustomEvent 心跳事件"
    >
      <span
        style={{
          width: '8px',
          height: '8px',
          borderRadius: '50%',
          backgroundColor: palette.dot,
          display: 'inline-block',
        }}
      />
      <span>{label}</span>
      <span
        style={{
          background: 'rgba(15, 23, 42, 0.08)',
          borderRadius: '999px',
          padding: '1px 7px',
          fontSize: '11px',
        }}
      >
        WC · {count}
      </span>
    </button>
  )
}
