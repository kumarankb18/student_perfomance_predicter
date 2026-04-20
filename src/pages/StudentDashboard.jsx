import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Home, BarChart3, BookOpen, Lightbulb,
  Calendar, FileText, ClipboardList, Award, Bell,
  TrendingUp, AlertCircle
} from 'lucide-react'
import { supabase, isSupabaseConfigured } from '../supabaseClient'
import Sidebar from '../components/Sidebar'
import StatCard from '../components/StatCard'
import PredictionCard from '../components/PredictionCard'
import { AcademicBarChart } from '../components/AttendanceChart'

function Toast({ message, type, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3500)
    return () => clearTimeout(t)
  }, [onClose])
  return (
    <div className={`toast ${type === 'error' ? 'toast-error' : 'toast-success'}`}>
      {message}
    </div>
  )
}

export default function StudentDashboard() {
  const navigate = useNavigate()
  const [student, setStudent] = useState(null)
  const [academic, setAcademic] = useState(null)
  const [prediction, setPrediction] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeSection, setActiveSection] = useState(0)
  const [toast, setToast] = useState(null)

  useEffect(() => {
    const stored = localStorage.getItem('loggedStudent')
    if (!stored) { navigate('/login'); return }
    const parsed = JSON.parse(stored)
    setStudent(parsed)
    if (!isSupabaseConfigured) {
      setLoading(false)
      setToast({ message: 'Supabase is not configured. Cannot load dashboard.', type: 'error' })
      return
    }
    fetchData(parsed.roll_number)
  }, [navigate])

  const fetchData = async (rollNumber) => {
    try {
      setLoading(true)
      const [academicRes, predictionRes] = await Promise.all([
        supabase.from('academic_data').select('*').eq('roll_number', rollNumber).single(),
        supabase.from('predictions').select('*').eq('roll_number', rollNumber).single(),
      ])
      if (academicRes.error) console.log('Academic data error:', academicRes.error)
      else setAcademic(academicRes.data)

      if (predictionRes.error) console.log('Prediction error:', predictionRes.error)
      else setPrediction(predictionRes.data)
    } catch (err) {
      console.error('Fetch error:', err)
      setToast({ message: 'Error loading data. Check your connection.', type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('loggedStudent')
    navigate('/login')
  }

  const getGreeting = () => {
    const h = new Date().getHours()
    if (h < 12) return 'Good Morning'
    if (h < 17) return 'Good Afternoon'
    return 'Good Evening'
  }

  const getAttendanceColor = (v) => {
    if (!v && v !== 0) return 'amber'
    if (v >= 75) return 'green'
    if (v >= 60) return 'amber'
    return 'red'
  }
  const getMarksColor = (v) => {
    if (!v && v !== 0) return 'amber'
    if (v >= 35) return 'green'
    if (v >= 25) return 'amber'
    return 'red'
  }
  const getAssignColor = (v) => {
    if (!v && v !== 0) return 'amber'
    if (v >= 70) return 'green'
    if (v >= 50) return 'amber'
    return 'red'
  }
  const getGpaColor = (v) => {
    if (!v && v !== 0) return 'amber'
    if (v >= 7) return 'green'
    if (v >= 5) return 'amber'
    return 'red'
  }

  const sidebarItems = [
    { label: 'Dashboard', icon: Home, onClick: () => setActiveSection(0) },
    { label: 'My Performance', icon: BarChart3, onClick: () => setActiveSection(1) },
    { label: 'Academic Data', icon: BookOpen, onClick: () => setActiveSection(2) },
    { label: 'Suggestions', icon: Lightbulb, onClick: () => setActiveSection(3) },
  ]

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  })

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#0F172A' }}>
        <div className="text-center">
          <div className="spinner mx-auto mb-4" />
          <p className="text-slate-400 text-sm">Loading your dashboard...</p>
        </div>
      </div>
    )
  }

  const noData = !academic && !prediction

  return (
    <div className="min-h-screen" style={{ background: '#0F172A' }}>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <Sidebar items={sidebarItems} user={student} userType="student" onLogout={handleLogout} />

      <main className="ml-64 min-h-screen">
        {/* Header */}
        <header
          className="sticky top-0 z-30 px-8 py-5 flex items-center justify-between"
          style={{ background: 'rgba(15,23,42,0.85)', backdropFilter: 'blur(16px)', borderBottom: '1px solid rgba(71,85,105,0.3)' }}
        >
          <div>
            <h1 className="text-xl font-bold text-white">
              {getGreeting()},{' '}
              <span className="gradient-text">{student?.name?.split(' ')[0]}</span>
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">{today}</p>
          </div>
          <div className="flex items-center gap-3">
            {prediction?.risk_level === 'High' && (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold pulse-red"
                style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)', color: '#F87171' }}>
                <AlertCircle className="w-3.5 h-3.5" />
                High Risk
              </div>
            )}
            <button className="relative w-10 h-10 rounded-xl flex items-center justify-center transition-colors cursor-pointer"
              style={{ background: 'rgba(51,65,85,0.5)', border: '1px solid rgba(71,85,105,0.4)' }}>
              <Bell className="w-4.5 h-4.5 text-slate-400" />
              {prediction?.risk_level === 'High' && (
                <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-red-500" />
              )}
            </button>
          </div>
        </header>

        <div className="p-8 space-y-8">
          {/* No Data Banner */}
          {noData && (
            <div className="rounded-2xl p-6 flex items-center gap-4"
              style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.25)' }}>
              <AlertCircle className="w-6 h-6 text-amber-400 flex-shrink-0" />
              <div>
                <p className="text-sm font-semibold text-amber-300">No Academic Data Found</p>
                <p className="text-xs text-slate-400 mt-0.5">
                  Your academic records haven't been added yet. Please contact your faculty.
                </p>
              </div>
            </div>
          )}

          {/* Stat Cards */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-4">Academic Overview</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                title="Attendance"
                value={academic?.attendance ?? 0}
                suffix="%"
                icon={Calendar}
                color={getAttendanceColor(academic?.attendance)}
                delay={0}
                subtitle={academic?.attendance >= 75 ? 'On track ✓' : 'Needs improvement'}
              />
              <StatCard
                title="Internal Marks"
                value={academic?.internal_marks ?? 0}
                suffix="/50"
                icon={FileText}
                color={getMarksColor(academic?.internal_marks)}
                delay={100}
                subtitle={academic?.internal_marks >= 35 ? 'Above average ✓' : 'Room to grow'}
              />
              <StatCard
                title="Assignment Score"
                value={academic?.assignment_score ?? 0}
                suffix="%"
                icon={ClipboardList}
                color={getAssignColor(academic?.assignment_score)}
                delay={200}
                subtitle={academic?.assignment_score >= 70 ? 'Excellent work ✓' : 'Keep submitting'}
              />
              <StatCard
                title="Previous GPA"
                value={academic?.previous_gpa ?? 0}
                suffix="/10"
                icon={Award}
                color={getGpaColor(academic?.previous_gpa)}
                delay={300}
                subtitle={academic?.previous_gpa >= 7 ? 'Strong GPA ✓' : 'Work towards 7.0'}
              />
            </div>
          </div>

          {/* Prediction + Suggestions */}
          {prediction && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-4">AI Prediction</p>
              <PredictionCard prediction={prediction} />
            </div>
          )}

          {/* Academic Chart */}
          {academic && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-4">Performance Breakdown</p>
              <AcademicBarChart data={academic} />
            </div>
          )}

          {/* Academic Details Table */}
          {academic && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-4">Detailed Records</p>
              <div className="rounded-2xl overflow-hidden" style={{ background: 'rgba(30,41,59,0.5)', border: '1px solid rgba(71,85,105,0.35)', backdropFilter: 'blur(12px)' }}>
                <table className="w-full">
                  <thead>
                    <tr style={{ background: 'rgba(15,23,42,0.6)', borderBottom: '1px solid rgba(71,85,105,0.3)' }}>
                      {['Metric', 'Score', 'Max', 'Status'].map(h => (
                        <th key={h} className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-widest text-slate-400">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700/30">
                    {[
                      { metric: 'Attendance', score: academic.attendance, max: 100, unit: '%', good: 75, warn: 60 },
                      { metric: 'Internal Marks', score: academic.internal_marks, max: 50, unit: '', good: 35, warn: 25 },
                      { metric: 'Assignment Score', score: academic.assignment_score, max: 100, unit: '%', good: 70, warn: 50 },
                      { metric: 'Previous GPA', score: academic.previous_gpa, max: 10, unit: '', good: 7, warn: 5 },
                    ].map((row) => {
                      const pct = (row.score / row.max) * 100
                      const statusColor = row.score >= row.good ? '#10B981' : row.score >= row.warn ? '#F59E0B' : '#EF4444'
                      const statusText = row.score >= row.good ? 'Good' : row.score >= row.warn ? 'Average' : 'Low'
                      return (
                        <tr key={row.metric} className="hover:bg-slate-700/20 transition-colors">
                          <td className="px-6 py-4 text-sm font-medium text-white">{row.metric}</td>
                          <td className="px-6 py-4 text-sm font-bold" style={{ color: statusColor }}>
                            {row.score?.toFixed(1)}{row.unit}
                          </td>
                          <td className="px-6 py-4">
                            <div className="w-32 h-2 rounded-full bg-slate-700 overflow-hidden">
                              <div className="h-full rounded-full transition-all duration-700"
                                style={{ width: `${Math.min(pct, 100)}%`, background: statusColor }} />
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className="px-2.5 py-1 rounded-full text-xs font-semibold"
                              style={{ background: `${statusColor}18`, color: statusColor, border: `1px solid ${statusColor}30` }}>
                              {statusText}
                            </span>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
