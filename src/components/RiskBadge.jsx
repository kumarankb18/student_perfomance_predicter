import React from 'react'

export default function RiskBadge({ level }) {
  const config = {
    Low:    { bg: 'rgba(16,185,129,0.12)', border: 'rgba(16,185,129,0.28)', text: '#34D399', dot: '#10B981', label: 'Low' },
    Medium: { bg: 'rgba(245,158,11,0.12)', border: 'rgba(245,158,11,0.28)', text: '#FBBF24', dot: '#F59E0B', label: 'Medium' },
    High:   { bg: 'rgba(239,68,68,0.12)',  border: 'rgba(239,68,68,0.28)',  text: '#F87171', dot: '#EF4444', label: 'High' },
  }

  const c = config[level] || config.Medium

  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold"
      style={{ background: c.bg, border: `1px solid ${c.border}`, color: c.text }}
    >
      <span
        className="w-1.5 h-1.5 rounded-full flex-shrink-0"
        style={{ background: c.dot, boxShadow: `0 0 6px ${c.dot}` }}
      />
      {c.label}
    </span>
  )
}
