import React, { useState, useMemo } from 'react'
import { Search, Eye, ChevronLeft, ChevronRight, ChevronUp, ChevronDown } from 'lucide-react'
import RiskBadge from './RiskBadge'

const PERF_STYLE = {
  Excellent: { bg: 'rgba(16,185,129,0.12)', color: '#34D399', border: 'rgba(16,185,129,0.28)' },
  Good:      { bg: 'rgba(6,182,212,0.12)',  color: '#22D3EE', border: 'rgba(6,182,212,0.28)'  },
  Average:   { bg: 'rgba(245,158,11,0.12)', color: '#FBBF24', border: 'rgba(245,158,11,0.28)' },
  Poor:      { bg: 'rgba(239,68,68,0.12)',  color: '#F87171', border: 'rgba(239,68,68,0.28)'  },
}

const ATT_COLOR = (v) => v >= 75 ? '#34D399' : v >= 60 ? '#FBBF24' : '#F87171'
const MARKS_COLOR = (v) => v >= 35 ? '#34D399' : v >= 25 ? '#FBBF24' : '#F87171'
const GPA_COLOR = (v) => v >= 7 ? '#34D399' : v >= 5 ? '#FBBF24' : '#F87171'

const PAGE_SIZE = 8

export default function StudentTable({ students, onViewStudent }) {
  const [search, setSearch]       = useState('')
  const [riskFilter, setRisk]     = useState('All')
  const [perfFilter, setPerf]     = useState('All')
  const [page, setPage]           = useState(1)
  const [sortKey, setSortKey]     = useState(null)
  const [sortDir, setSortDir]     = useState('asc')

  const toggleSort = (key) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortKey(key); setSortDir('asc') }
    setPage(1)
  }

  const filtered = useMemo(() => {
    let list = [...students]
    if (search) {
      const q = search.toLowerCase()
      list = list.filter(s =>
        s.name?.toLowerCase().includes(q) ||
        s.roll_number?.toLowerCase().includes(q)
      )
    }
    if (riskFilter !== 'All') list = list.filter(s => s.risk_level === riskFilter)
    if (perfFilter !== 'All') list = list.filter(s => s.predicted_performance === perfFilter)
    if (sortKey) {
      list.sort((a, b) => {
        const av = a[sortKey] ?? ''
        const bv = b[sortKey] ?? ''
        const cmp = typeof av === 'number' ? av - bv : String(av).localeCompare(String(bv))
        return sortDir === 'asc' ? cmp : -cmp
      })
    }
    return list
  }, [students, search, riskFilter, perfFilter, sortKey, sortDir])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const SortIcon = ({ k }) => {
    if (sortKey !== k) return <ChevronUp className="w-3 h-3 opacity-20" />
    return sortDir === 'asc'
      ? <ChevronUp className="w-3 h-3 text-indigo-400" />
      : <ChevronDown className="w-3 h-3 text-indigo-400" />
  }

  const selectStyle = {
    background: 'rgba(30,41,59,0.8)',
    border: '1px solid rgba(71,85,105,0.5)',
    color: '#94A3B8',
    borderRadius: '10px',
    padding: '8px 12px',
    fontSize: '13px',
    outline: 'none',
    cursor: 'pointer',
  }

  return (
    <div className="rounded-2xl overflow-hidden"
      style={{ background: 'rgba(30,41,59,0.5)', border: '1px solid rgba(71,85,105,0.35)', backdropFilter: 'blur(12px)' }}>

      {/* Filter Row */}
      <div className="p-5 flex flex-wrap items-center gap-3" style={{ borderBottom: '1px solid rgba(71,85,105,0.3)' }}>
        {/* Search */}
        <div className="flex items-center gap-2 flex-1 min-w-48 px-4 py-2.5 rounded-xl"
          style={{ background: 'rgba(15,23,42,0.6)', border: '1px solid rgba(71,85,105,0.4)' }}>
          <Search className="w-4 h-4 text-slate-500 flex-shrink-0" />
          <input
            type="text"
            placeholder="Search by name or roll number..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1) }}
            className="flex-1 bg-transparent text-sm text-white placeholder-slate-500 outline-none"
          />
        </div>

        {/* Risk Filter */}
        <select value={riskFilter} onChange={e => { setRisk(e.target.value); setPage(1) }} style={selectStyle}>
          <option value="All">All Risks</option>
          <option value="Low">Low Risk</option>
          <option value="Medium">Medium Risk</option>
          <option value="High">High Risk</option>
        </select>

        {/* Performance Filter */}
        <select value={perfFilter} onChange={e => { setPerf(e.target.value); setPage(1) }} style={selectStyle}>
          <option value="All">All Performance</option>
          <option value="Excellent">Excellent</option>
          <option value="Good">Good</option>
          <option value="Average">Average</option>
          <option value="Poor">Poor</option>
        </select>

        <span className="text-xs text-slate-500 ml-auto">
          {filtered.length} of {students.length} students
        </span>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[800px]">
          <thead>
            <tr style={{ background: 'rgba(15,23,42,0.5)', borderBottom: '1px solid rgba(71,85,105,0.25)' }}>
              {[
                { label: 'Student', key: 'name' },
                { label: 'Year', key: 'year' },
                { label: 'Attendance', key: 'attendance' },
                { label: 'Marks', key: 'internal_marks' },
                { label: 'GPA', key: 'previous_gpa' },
                { label: 'Performance', key: 'predicted_performance' },
                { label: 'Risk', key: 'risk_level' },
                { label: 'Action', key: null },
              ].map(({ label, key }) => (
                <th key={label}
                  className={`px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-400 ${key ? 'cursor-pointer hover:text-white transition-colors select-none' : ''}`}
                  onClick={() => key && toggleSort(key)}
                >
                  <div className="flex items-center gap-1">
                    {label}
                    {key && <SortIcon k={key} />}
                  </div>
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {paged.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-5 py-12 text-center text-slate-500 text-sm">
                  No students match the current filters.
                </td>
              </tr>
            ) : (
              paged.map((s, idx) => {
                const perf = PERF_STYLE[s.predicted_performance] || PERF_STYLE.Average
                return (
                  <tr key={s.id || idx}
                    className="border-b transition-colors"
                    style={{ borderColor: 'rgba(71,85,105,0.15)' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(51,65,85,0.25)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    {/* Student */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                          style={{ background: 'linear-gradient(135deg, #4F46E5, #7C3AED)' }}>
                          {s.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-white">{s.name}</p>
                          <p className="text-xs text-slate-500">{s.roll_number}</p>
                        </div>
                      </div>
                    </td>

                    {/* Year */}
                    <td className="px-5 py-4 text-sm text-slate-300">{s.year || '—'}</td>

                    {/* Attendance */}
                    <td className="px-5 py-4">
                      <span className="text-sm font-semibold" style={{ color: ATT_COLOR(s.attendance || 0) }}>
                        {s.attendance?.toFixed(1) ?? '—'}%
                      </span>
                    </td>

                    {/* Marks */}
                    <td className="px-5 py-4">
                      <span className="text-sm font-semibold" style={{ color: MARKS_COLOR(s.internal_marks || 0) }}>
                        {s.internal_marks?.toFixed(1) ?? '—'}/50
                      </span>
                    </td>

                    {/* GPA */}
                    <td className="px-5 py-4">
                      <span className="text-sm font-semibold" style={{ color: GPA_COLOR(s.previous_gpa || 0) }}>
                        {s.previous_gpa?.toFixed(2) ?? '—'}
                      </span>
                    </td>

                    {/* Performance */}
                    <td className="px-5 py-4">
                      {s.predicted_performance ? (
                        <span className="px-2.5 py-1 rounded-full text-xs font-semibold"
                          style={{ background: perf.bg, color: perf.color, border: `1px solid ${perf.border}` }}>
                          {s.predicted_performance}
                        </span>
                      ) : <span className="text-slate-600 text-xs">—</span>}
                    </td>

                    {/* Risk */}
                    <td className="px-5 py-4">
                      {s.risk_level ? <RiskBadge level={s.risk_level} /> : <span className="text-slate-600 text-xs">—</span>}
                    </td>

                    {/* Action */}
                    <td className="px-5 py-4">
                      <button
                        onClick={() => onViewStudent && onViewStudent(s)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer hover:scale-105"
                        style={{ background: 'rgba(79,70,229,0.12)', color: '#818CF8', border: '1px solid rgba(79,70,229,0.25)' }}
                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(79,70,229,0.22)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'rgba(79,70,229,0.12)'}
                      >
                        <Eye className="w-3.5 h-3.5" />
                        View
                      </button>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="px-5 py-4 flex items-center justify-between" style={{ borderTop: '1px solid rgba(71,85,105,0.25)' }}>
          <span className="text-xs text-slate-500">
            Page {page} of {totalPages} — showing {paged.length} results
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="w-8 h-8 rounded-lg flex items-center justify-center transition-all cursor-pointer disabled:opacity-30 disabled:cursor-default"
              style={{ background: 'rgba(51,65,85,0.5)', border: '1px solid rgba(71,85,105,0.4)' }}
            >
              <ChevronLeft className="w-4 h-4 text-slate-400" />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter(p => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
              .reduce((acc, p, i, arr) => {
                if (i > 0 && p - arr[i - 1] > 1) acc.push('...')
                acc.push(p)
                return acc
              }, [])
              .map((p, i) =>
                p === '...'
                  ? <span key={`dots-${i}`} className="text-xs text-slate-600 px-1">…</span>
                  : (
                    <button key={p}
                      onClick={() => setPage(p)}
                      className="w-8 h-8 rounded-lg text-xs font-semibold transition-all cursor-pointer"
                      style={{
                        background: page === p ? 'rgba(79,70,229,0.25)' : 'rgba(51,65,85,0.5)',
                        border: page === p ? '1px solid rgba(79,70,229,0.5)' : '1px solid rgba(71,85,105,0.4)',
                        color: page === p ? '#818CF8' : '#94A3B8',
                      }}
                    >
                      {p}
                    </button>
                  )
              )}
            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="w-8 h-8 rounded-lg flex items-center justify-center transition-all cursor-pointer disabled:opacity-30 disabled:cursor-default"
              style={{ background: 'rgba(51,65,85,0.5)', border: '1px solid rgba(71,85,105,0.4)' }}
            >
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
