import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Users, AlertTriangle, BarChart3, PlusCircle,
  Star, Calendar, Bell, ChevronDown, ChevronUp, X, Check,
  TrendingUp, Phone
} from 'lucide-react'
import { supabase, isSupabaseConfigured } from '../supabaseClient'
import Sidebar from '../components/Sidebar'
import StatCard from '../components/StatCard'
import StudentTable from '../components/StudentTable'
import RiskBadge from '../components/RiskBadge'
import { AttendanceVsPerformanceChart } from '../components/AttendanceChart'

function Toast({ message, type, onClose }) {
  React.useEffect(() => {
    const timer = setTimeout(onClose, 3500)
    return () => clearTimeout(timer)
  }, [onClose])
  return <div className={`toast ${type === 'error' ? 'toast-error' : 'toast-success'}`}>{message}</div>
}

export default function FacultyDashboard() {
  const navigate = useNavigate()
  const [faculty, setFaculty] = useState(null)
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState(null)
  const [showAddForm, setShowAddForm] = useState(false)
  const [activeSection, setActiveSection] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [viewStudent, setViewStudent] = useState(null)

  const [newStudent, setNewStudent] = useState({
    roll_number: '', name: '', year: '1st', department: '', password: '',
    attendance: '', internal_marks: '', assignment_score: '', previous_gpa: '',
  })

  useEffect(() => {
    const stored = localStorage.getItem('loggedFaculty')
    if (!stored) { navigate('/login'); return }
    setFaculty(JSON.parse(stored))
    if (!isSupabaseConfigured) {
      setLoading(false)
      setToast({ message: 'Supabase is not configured. Cannot load faculty dashboard.', type: 'error' })
      return
    }
    fetchAllData()
  }, [navigate])

  const fetchAllData = async () => {
    try {
      setLoading(true)

      // Fetch all students
      const { data: studentsData, error: studentsErr } = await supabase
        .from('students').select('*')
      if (studentsErr) console.log('Students error:', studentsErr)

      // Fetch all academic data
      const { data: academicData, error: academicErr } = await supabase
        .from('academic_data').select('*')
      if (academicErr) console.log('Academic error:', academicErr)

      // Fetch all predictions
      const { data: predictionsData, error: predictionsErr } = await supabase
        .from('predictions').select('*')
      if (predictionsErr) console.log('Predictions error:', predictionsErr)

      // Join data
      const joined = (studentsData || []).map(s => {
        const acad = (academicData || []).find(a => a.roll_number === s.roll_number) || {}
        const pred = (predictionsData || []).find(p => p.roll_number === s.roll_number) || {}
        return { ...s, ...acad, ...pred }
      })

      setStudents(joined)
    } catch (err) {
      console.error('Fetch error:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('loggedFaculty')
    navigate('/login')
  }

  const handleAddStudent = async (e) => {
    e.preventDefault()
    setSubmitting(true)

    try {
      const att = parseFloat(newStudent.attendance)
      const marks = parseFloat(newStudent.internal_marks)
      const assign = parseFloat(newStudent.assignment_score)
      const gpa = parseFloat(newStudent.previous_gpa)

      // Insert student
      const { error: sErr } = await supabase.from('students').insert([{
        roll_number: newStudent.roll_number,
        name: newStudent.name,
        year: newStudent.year,
        department: newStudent.department,
        password: newStudent.password,
      }])
      if (sErr) { console.log('Insert student error:', sErr); throw sErr }

      // Insert academic data
      const { error: aErr } = await supabase.from('academic_data').insert([{
        roll_number: newStudent.roll_number,
        attendance: att,
        internal_marks: marks,
        assignment_score: assign,
        previous_gpa: gpa,
      }])
      if (aErr) { console.log('Insert academic error:', aErr); throw aErr }

      // Hardcoded prediction logic
      let performance, risk, suggestion
      if (att > 80 && marks > 38) {
        performance = 'Excellent'
        risk = 'Low'
        suggestion = 'Outstanding performance! Keep maintaining your consistency. Consider mentoring peers. Explore advanced topics in your field.'
      } else if (att > 70 && marks > 30) {
        performance = 'Good'
        risk = 'Low'
        suggestion = 'Good progress! Try to improve attendance above 80%. Focus on assignments for better scores. Participate in extra-curricular activities.'
      } else if (att > 60 && marks > 22) {
        performance = 'Average'
        risk = 'Medium'
        suggestion = 'Needs improvement. Increase attendance regularly. Seek help from faculty during office hours. Create a structured study schedule.'
      } else {
        performance = 'Poor'
        risk = 'High'
        suggestion = 'Immediate attention required. Attend all classes without fail. Meet with academic advisor urgently. Join study groups for peer support.'
      }

      const { error: pErr } = await supabase.from('predictions').insert([{
        roll_number: newStudent.roll_number,
        predicted_performance: performance,
        risk_level: risk,
        suggestion: suggestion,
      }])
      if (pErr) { console.log('Insert prediction error:', pErr); throw pErr }

      setToast({ message: 'Student added successfully!', type: 'success' })
      setNewStudent({
        roll_number: '', name: '', year: '1st', department: '', password: '',
        attendance: '', internal_marks: '', assignment_score: '', previous_gpa: '',
      })
      setShowAddForm(false)
      fetchAllData()
    } catch (err) {
      console.error('Add student error:', err)
      setToast({ message: 'Failed to add student. Please try again.', type: 'error' })
    } finally {
      setSubmitting(false)
    }
  }

  const highRiskStudents = students.filter(s => s.risk_level === 'High')
  const excellentCount = students.filter(s => s.predicted_performance === 'Excellent').length
  const avgAttendance = students.length > 0
    ? (students.reduce((sum, s) => sum + (s.attendance || 0), 0) / students.length).toFixed(1)
    : 0

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  })

  const sidebarItems = [
    { label: 'Overview', icon: LayoutDashboard, onClick: () => setActiveSection(0) },
    { label: 'Students', icon: Users, onClick: () => setActiveSection(1) },
    { label: 'Risk Alerts', icon: AlertTriangle, onClick: () => setActiveSection(2), badge: highRiskStudents.length || null },
    { label: 'Analytics', icon: BarChart3, onClick: () => setActiveSection(3) },
    { label: 'Add Student', icon: PlusCircle, onClick: () => { setActiveSection(4); setShowAddForm(true) } },
  ]

  if (loading) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <div className="text-center">
          <div className="spinner mx-auto mb-4" />
          <p className="text-text-secondary text-sm">Loading faculty dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-bg">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <Sidebar
        items={sidebarItems}
        user={faculty}
        userType="faculty"
        onLogout={handleLogout}
      />

      {/* Student Detail Modal */}
      {viewStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm fade-in">
          <div className="glass-card rounded-2xl p-8 max-w-lg w-full slide-up relative">
            <button onClick={() => setViewStudent(null)}
              className="absolute top-4 right-4 w-8 h-8 rounded-lg flex items-center justify-center hover:bg-surface transition-colors cursor-pointer">
              <X className="w-4 h-4 text-text-secondary" />
            </button>
            <div className="flex items-center gap-4 mb-6">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-lg font-bold text-white"
                style={{ background: 'linear-gradient(135deg, #4F46E5, #7C3AED)' }}>
                {viewStudent.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
              </div>
              <div>
                <h3 className="text-lg font-bold text-text-primary">{viewStudent.name}</h3>
                <p className="text-sm text-text-secondary">{viewStudent.roll_number} • {viewStudent.year} Year • {viewStudent.department}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 mb-6">
              {[
                { label: 'Attendance', value: `${viewStudent.attendance?.toFixed(1)}%` },
                { label: 'Internal Marks', value: `${viewStudent.internal_marks?.toFixed(1)}/50` },
                { label: 'Assignment', value: `${viewStudent.assignment_score?.toFixed(1)}%` },
                { label: 'GPA', value: `${viewStudent.previous_gpa?.toFixed(2)}/10` },
              ].map((item, idx) => (
                <div key={idx} className="bg-surface rounded-xl p-4">
                  <p className="text-xs text-text-secondary uppercase tracking-wider mb-1">{item.label}</p>
                  <p className="text-lg font-bold text-text-primary">{item.value}</p>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-3 mb-4">
              <span className="text-sm text-text-secondary">Performance:</span>
              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                viewStudent.predicted_performance === 'Excellent' ? 'bg-success/15 text-success border border-success/30' :
                viewStudent.predicted_performance === 'Good' ? 'bg-accent/15 text-accent border border-accent/30' :
                viewStudent.predicted_performance === 'Average' ? 'bg-warning/15 text-warning border border-warning/30' :
                'bg-danger/15 text-danger border border-danger/30'
              }`}>{viewStudent.predicted_performance}</span>
              <span className="text-sm text-text-secondary ml-2">Risk:</span>
              <RiskBadge level={viewStudent.risk_level} />
            </div>
            {viewStudent.suggestion && (
              <div className="bg-surface rounded-xl p-4">
                <p className="text-xs text-text-secondary uppercase tracking-wider mb-2">Suggestion</p>
                <p className="text-sm text-text-primary leading-relaxed">{viewStudent.suggestion}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="ml-64 min-h-screen">
        {/* Top Header */}
        <header className="sticky top-0 z-30 glass border-b border-border/30 px-8 py-5">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-text-primary">Faculty Control Panel</h1>
              <p className="text-xs text-text-secondary mt-1">
                {faculty?.name} • {faculty?.department} • {today}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => { setShowAddForm(!showAddForm); setActiveSection(4) }}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white transition-all hover:scale-105 cursor-pointer"
                style={{ background: 'linear-gradient(135deg, #4F46E5, #7C3AED)' }}
              >
                <PlusCircle className="w-4 h-4" />
                Add Student
              </button>
              <button className="relative w-10 h-10 rounded-xl flex items-center justify-center glass-card hover:bg-surface transition-colors cursor-pointer">
                <Bell className="w-5 h-5 text-text-secondary" />
                {highRiskStudents.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-danger text-[10px] font-bold text-white flex items-center justify-center">
                    {highRiskStudents.length}
                  </span>
                )}
              </button>
            </div>
          </div>
        </header>

        <div className="p-8 space-y-8">
          {/* Summary Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <StatCard title="Total Students" value={students.length} icon={Users} color="indigo" delay={100} />
            <StatCard title="At-Risk Students" value={highRiskStudents.length} icon={AlertTriangle} color="red" delay={200} />
            <StatCard title="Top Performers" value={excellentCount} icon={Star} color="green" delay={300} />
            <StatCard title="Avg Attendance" value={avgAttendance} suffix="%" icon={Calendar} color="cyan" delay={400} />
          </div>

          {/* Students Table */}
          <div>
            <h2 className="text-lg font-bold text-text-primary mb-4">All Students</h2>
            <StudentTable students={students} onViewStudent={setViewStudent} />
          </div>

          {/* Risk Alerts */}
          {highRiskStudents.length > 0 && (
            <div>
              <h2 className="text-lg font-bold text-text-primary mb-4 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-danger" />
                Risk Alerts
                <span className="px-2 py-0.5 text-xs rounded-full bg-danger/20 text-danger font-semibold">{highRiskStudents.length}</span>
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {highRiskStudents.map((s, idx) => (
                  <div key={idx} className="glass-card rounded-2xl p-5 border-l-4 border-l-danger slide-up hover:scale-[1.01] transition-transform"
                    style={{ animationDelay: `${idx * 100}ms`, animationFillMode: 'forwards', opacity: 0 }}>
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h4 className="font-semibold text-text-primary">{s.name}</h4>
                        <p className="text-xs text-text-secondary">{s.roll_number}</p>
                      </div>
                      <RiskBadge level="High" />
                    </div>
                    <p className="text-sm text-text-secondary leading-relaxed mb-4">{s.suggestion || 'No suggestion available.'}</p>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setViewStudent(s)}
                        className="flex items-center gap-1.5 text-xs font-medium px-4 py-2 rounded-lg transition-all cursor-pointer"
                        style={{ color: '#818CF8', background: 'rgba(79,70,229,0.12)', border: '1px solid rgba(79,70,229,0.28)' }}
                      >
                        View Details
                      </button>
                      <button
                        className="flex items-center gap-1.5 text-xs font-medium px-4 py-2 rounded-lg transition-all cursor-pointer"
                        style={{ color: '#34D399', background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.25)' }}
                      >
                        <Phone className="w-3 h-3" />
                        Contact
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Attendance Chart */}
          <AttendanceVsPerformanceChart students={students} />

          {/* Add Student Form */}
          {showAddForm && (
            <div className="slide-up" id="add-student-form">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-text-primary flex items-center gap-2">
                  <PlusCircle className="w-5 h-5 text-primary" />
                  Add New Student
                </h2>
                <button onClick={() => setShowAddForm(false)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-surface transition-colors cursor-pointer">
                  <X className="w-4 h-4 text-text-secondary" />
                </button>
              </div>

              <form onSubmit={handleAddStudent} className="glass-card rounded-2xl p-8">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {/* Student Info */}
                  <div>
                    <label className="block text-xs font-medium uppercase tracking-wider text-text-secondary mb-2">Roll Number *</label>
                    <input type="text" required value={newStudent.roll_number}
                      onChange={e => setNewStudent(p => ({ ...p, roll_number: e.target.value }))}
                      className="w-full px-4 py-3 rounded-xl bg-surface border border-border/50 text-sm text-text-primary placeholder-text-secondary focus:outline-none focus:border-primary/50 transition-colors"
                      placeholder="e.g. CSE2024001" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium uppercase tracking-wider text-text-secondary mb-2">Full Name *</label>
                    <input type="text" required value={newStudent.name}
                      onChange={e => setNewStudent(p => ({ ...p, name: e.target.value }))}
                      className="w-full px-4 py-3 rounded-xl bg-surface border border-border/50 text-sm text-text-primary placeholder-text-secondary focus:outline-none focus:border-primary/50 transition-colors"
                      placeholder="e.g. John Doe" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium uppercase tracking-wider text-text-secondary mb-2">Year *</label>
                    <select required value={newStudent.year}
                      onChange={e => setNewStudent(p => ({ ...p, year: e.target.value }))}
                      className="w-full px-4 py-3 rounded-xl bg-surface border border-border/50 text-sm text-text-primary focus:outline-none focus:border-primary/50 cursor-pointer transition-colors">
                      <option value="1st">1st Year</option>
                      <option value="2nd">2nd Year</option>
                      <option value="3rd">3rd Year</option>
                      <option value="4th">4th Year</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium uppercase tracking-wider text-text-secondary mb-2">Department *</label>
                    <select required value={newStudent.department}
                      onChange={e => setNewStudent(p => ({ ...p, department: e.target.value }))}
                      className="w-full px-4 py-3 rounded-xl bg-surface border border-border/50 text-sm text-text-primary focus:outline-none focus:border-primary/50 cursor-pointer transition-colors">
                      <option value="">Select Department</option>
                      <option value="CSE">CSE</option>
                      <option value="ECE">ECE</option>
                      <option value="EEE">EEE</option>
                      <option value="MECH">MECH</option>
                      <option value="CIVIL">CIVIL</option>
                      <option value="IT">IT</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium uppercase tracking-wider text-text-secondary mb-2">Password *</label>
                    <input type="password" required value={newStudent.password}
                      onChange={e => setNewStudent(p => ({ ...p, password: e.target.value }))}
                      className="w-full px-4 py-3 rounded-xl bg-surface border border-border/50 text-sm text-text-primary placeholder-text-secondary focus:outline-none focus:border-primary/50 transition-colors"
                      placeholder="Set password" />
                  </div>

                  {/* Divider */}
                  <div className="col-span-full border-t border-border/30 my-2" />

                  {/* Academic Data */}
                  <div>
                    <label className="block text-xs font-medium uppercase tracking-wider text-text-secondary mb-2">Attendance (%) *</label>
                    <input type="number" required min="0" max="100" step="0.1" value={newStudent.attendance}
                      onChange={e => setNewStudent(p => ({ ...p, attendance: e.target.value }))}
                      className="w-full px-4 py-3 rounded-xl bg-surface border border-border/50 text-sm text-text-primary placeholder-text-secondary focus:outline-none focus:border-primary/50 transition-colors"
                      placeholder="0 - 100" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium uppercase tracking-wider text-text-secondary mb-2">Internal Marks (/50) *</label>
                    <input type="number" required min="0" max="50" step="0.1" value={newStudent.internal_marks}
                      onChange={e => setNewStudent(p => ({ ...p, internal_marks: e.target.value }))}
                      className="w-full px-4 py-3 rounded-xl bg-surface border border-border/50 text-sm text-text-primary placeholder-text-secondary focus:outline-none focus:border-primary/50 transition-colors"
                      placeholder="0 - 50" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium uppercase tracking-wider text-text-secondary mb-2">Assignment Score (%) *</label>
                    <input type="number" required min="0" max="100" step="0.1" value={newStudent.assignment_score}
                      onChange={e => setNewStudent(p => ({ ...p, assignment_score: e.target.value }))}
                      className="w-full px-4 py-3 rounded-xl bg-surface border border-border/50 text-sm text-text-primary placeholder-text-secondary focus:outline-none focus:border-primary/50 transition-colors"
                      placeholder="0 - 100" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium uppercase tracking-wider text-text-secondary mb-2">Previous GPA (/10) *</label>
                    <input type="number" required min="0" max="10" step="0.01" value={newStudent.previous_gpa}
                      onChange={e => setNewStudent(p => ({ ...p, previous_gpa: e.target.value }))}
                      className="w-full px-4 py-3 rounded-xl bg-surface border border-border/50 text-sm text-text-primary placeholder-text-secondary focus:outline-none focus:border-primary/50 transition-colors"
                      placeholder="0 - 10" />
                  </div>
                </div>

                <div className="flex items-center gap-4 mt-8">
                  <button type="submit" disabled={submitting}
                    className="flex items-center gap-2 px-8 py-3 rounded-xl text-sm font-semibold text-white transition-all hover:scale-105 disabled:opacity-60 cursor-pointer"
                    style={{ background: 'linear-gradient(135deg, #4F46E5, #7C3AED)' }}>
                    {submitting ? (
                      <div className="spinner w-4 h-4 border-2 border-white/30 border-t-white" />
                    ) : (
                      <Check className="w-4 h-4" />
                    )}
                    {submitting ? 'Adding...' : 'Add Student'}
                  </button>
                  <button type="button" onClick={() => setShowAddForm(false)}
                    className="px-6 py-3 rounded-xl text-sm font-medium text-text-secondary border border-border/50 hover:bg-surface transition-all cursor-pointer">
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
