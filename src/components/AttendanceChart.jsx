import React from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts'

const DARK_TOOLTIP_STYLE = {
  contentStyle: {
    background: '#1E293B',
    border: '1px solid #475569',
    borderRadius: '12px',
    color: '#F1F5F9',
    fontSize: '13px',
    boxShadow: '0 4px 24px rgba(0,0,0,0.4)',
  },
  cursor: { fill: 'rgba(255,255,255,0.03)' },
}

export function AcademicBarChart({ data }) {
  if (!data) return null

  const chartData = [
    { name: 'Attendance', value: parseFloat((data.attendance || 0).toFixed(1)), fill: '#06B6D4' },
    { name: 'Int. Marks', value: parseFloat(((data.internal_marks || 0) / 50 * 100).toFixed(1)), fill: '#4F46E5' },
    { name: 'Assignments', value: parseFloat((data.assignment_score || 0).toFixed(1)), fill: '#7C3AED' },
    { name: 'GPA Score', value: parseFloat(((data.previous_gpa || 0) / 10 * 100).toFixed(1)), fill: '#10B981' },
  ]

  return (
    <div className="glass-card rounded-2xl p-6 slide-up">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-bold text-text-primary">Academic Performance Overview</h3>
          <p className="text-xs text-text-secondary mt-1">Normalized scores out of 100%</p>
        </div>
        <div className="flex items-center gap-4 text-xs">
          {chartData.map((d) => (
            <div key={d.name} className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full" style={{ background: d.fill }} />
              <span className="text-text-secondary">{d.name}</span>
            </div>
          ))}
        </div>
      </div>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={chartData} barSize={44} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fill: '#94A3B8', fontSize: 12, fontWeight: 500 }}
            axisLine={{ stroke: '#334155' }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: '#94A3B8', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            domain={[0, 100]}
            tickFormatter={(v) => `${v}%`}
          />
          <Tooltip
            {...DARK_TOOLTIP_STYLE}
            formatter={(val) => [`${val}%`, 'Score']}
          />
          <Bar dataKey="value" radius={[8, 8, 0, 0]}>
            {chartData.map((entry, idx) => (
              <Cell key={`cell-${idx}`} fill={entry.fill} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export function AttendanceVsPerformanceChart({ students }) {
  if (!students || students.length === 0) return null

  const riskColors = { Low: '#10B981', Medium: '#F59E0B', High: '#EF4444' }

  const chartData = students
    .filter(s => s.attendance != null)
    .map(s => ({
      name: s.name?.split(' ')[0] || 'N/A',
      attendance: parseFloat((s.attendance || 0).toFixed(1)),
      marks: parseFloat((s.internal_marks || 0).toFixed(1)),
      risk: s.risk_level || 'Medium',
      fill: riskColors[s.risk_level] || '#F59E0B',
    }))

  return (
    <div className="glass-card rounded-2xl p-6 slide-up">
      <div className="flex items-center justify-between mb-2">
        <div>
          <h3 className="text-lg font-bold text-text-primary">Attendance vs Academic Performance</h3>
          <p className="text-xs text-text-secondary mt-1">Attendance % per student, color-coded by risk</p>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-success" /><span className="text-text-secondary">Low Risk</span></div>
          <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-warning" /><span className="text-text-secondary">Medium</span></div>
          <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-danger" /><span className="text-text-secondary">High Risk</span></div>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={320}>
        <BarChart data={chartData} barSize={28} margin={{ top: 10, right: 10, left: -10, bottom: 40 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fill: '#94A3B8', fontSize: 11 }}
            axisLine={{ stroke: '#334155' }}
            tickLine={false}
            angle={-30}
            textAnchor="end"
            height={55}
          />
          <YAxis
            tick={{ fill: '#94A3B8', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `${v}%`}
            domain={[0, 100]}
          />
          <Tooltip
            {...DARK_TOOLTIP_STYLE}
            formatter={(val, name) => [`${val}%`, name === 'attendance' ? 'Attendance' : 'Marks']}
          />
          <Bar dataKey="attendance" name="Attendance" radius={[6, 6, 0, 0]}>
            {chartData.map((entry, idx) => (
              <Cell key={`cell-${idx}`} fill={entry.fill} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export default AcademicBarChart
