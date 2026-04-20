import React, { useState, useEffect } from 'react'

export default function StatCard({ title, value, icon: Icon, color, suffix = '', delay = 0, subtitle }) {
  const [displayValue, setDisplayValue] = useState(0)
  const [mounted, setMounted] = useState(false)

  const colorMap = {
    indigo: { bg: 'rgba(79,70,229,0.10)', border: 'rgba(79,70,229,0.22)', text: '#818CF8', glow: 'rgba(79,70,229,0.12)', iconBg: 'rgba(79,70,229,0.18)' },
    cyan:   { bg: 'rgba(6,182,212,0.10)', border: 'rgba(6,182,212,0.22)', text: '#22D3EE', glow: 'rgba(6,182,212,0.12)', iconBg: 'rgba(6,182,212,0.18)' },
    green:  { bg: 'rgba(16,185,129,0.10)', border: 'rgba(16,185,129,0.22)', text: '#34D399', glow: 'rgba(16,185,129,0.12)', iconBg: 'rgba(16,185,129,0.18)' },
    amber:  { bg: 'rgba(245,158,11,0.10)', border: 'rgba(245,158,11,0.22)', text: '#FBBF24', glow: 'rgba(245,158,11,0.12)', iconBg: 'rgba(245,158,11,0.18)' },
    red:    { bg: 'rgba(239,68,68,0.10)', border: 'rgba(239,68,68,0.22)', text: '#F87171', glow: 'rgba(239,68,68,0.12)', iconBg: 'rgba(239,68,68,0.18)' },
    violet: { bg: 'rgba(124,58,237,0.10)', border: 'rgba(124,58,237,0.22)', text: '#A78BFA', glow: 'rgba(124,58,237,0.12)', iconBg: 'rgba(124,58,237,0.18)' },
  }

  const c = colorMap[color] || colorMap.indigo

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), delay)
    return () => clearTimeout(timer)
  }, [delay])

  useEffect(() => {
    if (!mounted) return
    const numVal = parseFloat(value)
    if (isNaN(numVal)) {
      setDisplayValue(value)
      return
    }
    const duration = 1000
    const startTime = performance.now()

    function animate(currentTime) {
      const elapsed = currentTime - startTime
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      const current = numVal * eased
      setDisplayValue(Number.isInteger(numVal) ? Math.round(current) : current.toFixed(1))
      if (progress < 1) requestAnimationFrame(animate)
    }
    requestAnimationFrame(animate)
  }, [value, mounted])

  return (
    <div
      className={`relative rounded-2xl p-5 transition-all duration-300 hover:scale-[1.02] hover:-translate-y-1 cursor-default ${mounted ? 'fade-in' : 'opacity-0'}`}
      style={{
        background: `linear-gradient(135deg, ${c.bg}, rgba(30,41,59,0.6))`,
        border: `1px solid ${c.border}`,
        boxShadow: `0 4px 24px ${c.glow}`,
        animationDelay: `${delay}ms`,
        animationFillMode: 'forwards',
      }}
    >
      {/* Subtle top accent line */}
      <div className="absolute top-0 left-6 right-6 h-px" style={{ background: `linear-gradient(90deg, transparent, ${c.text}40, transparent)` }} />

      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: c.text, opacity: 0.75 }}>{title}</p>
          <p className="text-3xl font-black tracking-tight text-white">
            {displayValue}<span className="text-lg font-semibold ml-0.5" style={{ color: c.text, opacity: 0.8 }}>{suffix}</span>
          </p>
          {subtitle && <p className="text-xs mt-1" style={{ color: c.text, opacity: 0.6 }}>{subtitle}</p>}
        </div>
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ml-3"
          style={{ background: c.iconBg, border: `1px solid ${c.border}` }}
        >
          <Icon className="w-6 h-6" style={{ color: c.text }} />
        </div>
      </div>
    </div>
  )
}
