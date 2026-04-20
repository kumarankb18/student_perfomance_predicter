import React from 'react'
import { Sparkles, Lightbulb, TrendingUp } from 'lucide-react'
import RiskBadge from './RiskBadge'

export default function PredictionCard({ prediction }) {
  if (!prediction) return null

  const perf = prediction.predicted_performance || 'N/A'
  const risk = prediction.risk_level || 'N/A'
  const suggestion = prediction.suggestion || 'No suggestions available.'

  const perfConfig = {
    Excellent: { color: '#10B981', glow: 'rgba(16,185,129,0.25)', confidence: 90, emoji: '🏆' },
    Good: { color: '#06B6D4', glow: 'rgba(6,182,212,0.25)', confidence: 75, emoji: '👍' },
    Average: { color: '#F59E0B', glow: 'rgba(245,158,11,0.25)', confidence: 55, emoji: '📊' },
    Poor: { color: '#EF4444', glow: 'rgba(239,68,68,0.25)', confidence: 35, emoji: '⚠️' },
  }

  const config = perfConfig[perf] || perfConfig.Average

  // Parse suggestion into bullet points
  const bullets = suggestion.includes('.')
    ? suggestion.split('.').filter(s => s.trim().length > 3).slice(0, 3).map(s => s.trim())
    : [suggestion]

  return (
    <div className="space-y-6 slide-up">
      {/* Prediction Badge */}
      <div className="glass-card rounded-2xl p-8 text-center"
        style={{ boxShadow: `0 0 40px ${config.glow}` }}>
        <div className="flex items-center justify-center gap-2 mb-4">
          <Sparkles className="w-5 h-5 text-primary" />
          <h3 className="text-lg font-semibold text-text-primary">Your Performance Prediction</h3>
        </div>

        <div className={`inline-flex items-center gap-3 px-8 py-4 rounded-2xl text-3xl font-bold mb-6 ${perf === 'Poor' ? 'pulse-red' : ''}`}
          style={{
            color: config.color,
            background: `${config.color}15`,
            border: `2px solid ${config.color}40`,
            boxShadow: `0 0 30px ${config.glow}`,
          }}>
          <span className="text-4xl">{config.emoji}</span>
          {perf}
        </div>

        <div className="flex items-center justify-center gap-6 mb-6">
          <div className="flex items-center gap-2">
            <span className="text-sm text-text-secondary">Risk Level:</span>
            <RiskBadge level={risk} />
          </div>
        </div>

        {/* Confidence Bar */}
        <div className="max-w-md mx-auto">
          <div className="flex justify-between text-xs text-text-secondary mb-2">
            <span>Confidence Score</span>
            <span style={{ color: config.color }}>{config.confidence}%</span>
          </div>
          <div className="w-full h-3 rounded-full bg-surface overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-1000 ease-out"
              style={{
                width: `${config.confidence}%`,
                background: `linear-gradient(90deg, ${config.color}, ${config.color}80)`,
                boxShadow: `0 0 12px ${config.glow}`,
              }}
            />
          </div>
        </div>
      </div>

      {/* Suggestion Box */}
      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-warning/15 border border-warning/25">
            <Lightbulb className="w-5 h-5 text-warning" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-text-primary">Recommended Actions</h3>
            <p className="text-xs text-text-secondary">Personalized suggestions to improve performance</p>
          </div>
        </div>
        <div className="space-y-3">
          {bullets.map((bullet, idx) => (
            <div key={idx} className="flex items-start gap-3 p-3 rounded-xl bg-surface/50 hover:bg-surface transition-colors">
              <div className="mt-0.5 w-6 h-6 rounded-lg flex items-center justify-center bg-primary/15 flex-shrink-0">
                <TrendingUp className="w-3.5 h-3.5 text-primary" />
              </div>
              <p className="text-sm text-text-secondary leading-relaxed">{bullet}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
