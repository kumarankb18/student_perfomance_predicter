import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Shield, User, Lock, Eye, EyeOff, IdCard, BookOpen, Users, TrendingUp, GraduationCap } from 'lucide-react'
import { supabase, isSupabaseConfigured } from '../supabaseClient'

function Toast({ message, type, onClose }) {
  React.useEffect(() => {
    const timer = setTimeout(onClose, 3500)
    return () => clearTimeout(timer)
  }, [onClose])

  return (
    <div className={`toast ${type === 'error' ? 'toast-error' : 'toast-success'}`}>
      {message}
    </div>
  )
}

export default function LoginPage() {
  const navigate = useNavigate()
  const [role, setRole] = useState('student')
  const [formData, setFormData] = useState({ identifier: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState(null)
  const supabaseConfigured = isSupabaseConfigured

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!supabaseConfigured) {
      setToast({
        message: 'Supabase is not configured. Add your project URL and anon key in src/supabaseClient.js.',
        type: 'error',
      })
      return
    }

    setLoading(true)

    try {
      if (role === 'student') {
        const { data, error } = await supabase
          .from('students')
          .select('*')
          .eq('roll_number', formData.identifier)
          .eq('password', formData.password)
          .single()

        if (error || !data) {
          setToast({ message: 'Invalid credentials. Please try again.', type: 'error' })
          console.log('Student login error:', error)
        } else {
          localStorage.setItem('loggedStudent', JSON.stringify(data))
          setToast({ message: 'Login successful! Redirecting...', type: 'success' })
          setTimeout(() => navigate('/student-dashboard'), 800)
        }
      } else {
        const { data, error } = await supabase
          .from('faculty')
          .select('*')
          .eq('faculty_reg_number', formData.identifier)
          .eq('password', formData.password)
          .single()

        if (error || !data) {
          setToast({ message: 'Invalid credentials. Please try again.', type: 'error' })
          console.log('Faculty login error:', error)
        } else {
          localStorage.setItem('loggedFaculty', JSON.stringify(data))
          setToast({ message: 'Login successful! Redirecting...', type: 'success' })
          setTimeout(() => navigate('/faculty-dashboard'), 800)
        }
      }
    } catch (err) {
      console.error('Login error:', err)
      setToast({ message: 'Something went wrong. Please try again.', type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-bg flex">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Left Decorative Panel */}
      <div className="hidden lg:flex lg:w-[42%] relative overflow-hidden flex-col items-center justify-center p-12"
        style={{ background: 'linear-gradient(135deg, #1a1147 0%, #0F172A 50%, #0c2340 100%)' }}>

        {/* Animated gradient orbs */}
        <div className="absolute top-20 left-10 w-64 h-64 rounded-full blur-3xl opacity-30 float-animation"
          style={{ background: 'radial-gradient(circle, #4F46E5, transparent)' }} />
        <div className="absolute bottom-20 right-10 w-48 h-48 rounded-full blur-3xl opacity-20 float-animation"
          style={{ background: 'radial-gradient(circle, #7C3AED, transparent)', animationDelay: '1.5s' }} />

        <div className="relative z-10 text-center max-w-sm">
          <div className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-8 pulse-glow"
            style={{ background: 'linear-gradient(135deg, #4F46E5, #7C3AED)' }}>
            <GraduationCap className="w-10 h-10 text-white" />
          </div>

          <h2 className="text-3xl font-bold text-text-primary mb-4">Welcome Back</h2>
          <p className="text-text-secondary leading-relaxed mb-10">
            Access your academic dashboard to track performance, view predictions, and get personalized recommendations.
          </p>

          {/* Floating stat cards */}
          <div className="space-y-4">
            {[
              { icon: Users, label: '500+ Active Users', color: '#4F46E5' },
              { icon: TrendingUp, label: '94% Accuracy Rate', color: '#06B6D4' },
              { icon: BookOpen, label: 'Real-time Analytics', color: '#10B981' },
            ].map((item, idx) => (
              <div key={idx} className="glass-card rounded-xl px-5 py-3 flex items-center gap-3 slide-up"
                style={{ animationDelay: `${idx * 200}ms`, animationFillMode: 'forwards', opacity: 0 }}>
                <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: `${item.color}20` }}>
                  <item.icon className="w-4 h-4" style={{ color: item.color }} />
                </div>
                <span className="text-sm font-medium text-text-secondary">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Login Form Panel */}
      <div className="flex-1 flex items-center justify-center p-6 md:p-12 relative">
        <div className="gradient-mesh" />

        <div className="relative z-10 w-full max-w-md">
          {!supabaseConfigured && (
            <div className="mb-6 rounded-2xl p-4 bg-danger/10 border border-danger/20 text-danger text-sm">
              Supabase is not configured. Update <code>src/supabaseClient.js</code> with your project URL and anon key.
            </div>
          )}
          {/* Logo on mobile */}
          <div className="flex items-center gap-3 mb-10 lg:mb-12">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #4F46E5, #7C3AED)' }}>
              <Shield className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold gradient-text">EduPredict</span>
          </div>

          <h1 className="text-2xl font-bold text-text-primary mb-2">Sign in to your account</h1>
          <p className="text-sm text-text-secondary mb-8">Choose your role and enter your credentials</p>

          {/* Role Toggle */}
          <div className="flex rounded-xl bg-surface p-1 mb-8">
            {['student', 'faculty'].map(r => (
              <button
                key={r}
                onClick={() => { setRole(r); setFormData({ identifier: '', password: '' }) }}
                className={`flex-1 py-3 rounded-lg text-sm font-semibold transition-all duration-300 cursor-pointer ${
                  role === r
                    ? r === 'student'
                      ? 'bg-primary text-white shadow-lg shadow-primary/25'
                      : 'bg-secondary text-white shadow-lg shadow-secondary/25'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                {r === 'student' ? '🎓 Student' : '👨‍🏫 Faculty'}
              </button>
            ))}
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-text-secondary mb-2">
                {role === 'student' ? 'Roll Number' : 'Faculty Registration Number'}
              </label>
              <div className="relative">
                {role === 'student'
                  ? <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
                  : <IdCard className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
                }
                <input
                  type="text"
                  name="identifier"
                  value={formData.identifier}
                  onChange={handleChange}
                  placeholder={role === 'student' ? 'Enter your roll number' : 'Enter registration number'}
                  required
                  className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-surface border border-border/50 text-text-primary placeholder-text-secondary text-sm focus:outline-none focus:border-primary/60 focus:ring-2 focus:ring-primary/20 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-text-secondary mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  required
                  className="w-full pl-11 pr-12 py-3.5 rounded-xl bg-surface border border-border/50 text-text-primary placeholder-text-secondary text-sm focus:outline-none focus:border-primary/60 focus:ring-2 focus:ring-primary/20 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl text-sm font-semibold text-white transition-all duration-300 hover:scale-[1.02] hover:shadow-xl disabled:opacity-60 disabled:hover:scale-100 cursor-pointer flex items-center justify-center gap-2"
              style={{
                background: role === 'student'
                  ? 'linear-gradient(135deg, #4F46E5, #6366F1)'
                  : 'linear-gradient(135deg, #7C3AED, #8B5CF6)',
                boxShadow: role === 'student'
                  ? '0 8px 24px rgba(79,70,229,0.3)'
                  : '0 8px 24px rgba(124,58,237,0.3)',
              }}
            >
              {loading ? (
                <div className="spinner w-5 h-5 border-2 border-white/30 border-t-white" />
              ) : (
                <>Login as {role === 'student' ? 'Student' : 'Faculty'}</>
              )}
            </button>
          </form>

          <p className="text-center text-xs text-text-secondary mt-8">
            <button onClick={() => navigate('/')} className="text-primary hover:text-primary/80 font-medium transition-colors cursor-pointer">
              ← Back to Home
            </button>
          </p>
        </div>
      </div>
    </div>
  )
}
