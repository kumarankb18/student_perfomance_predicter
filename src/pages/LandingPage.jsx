import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Shield, Brain, ShieldAlert, Lightbulb, ArrowRight, Sparkles, Users, Target, Zap, ChevronRight, GraduationCap, Mail } from 'lucide-react'

function AnimatedCounter({ end, suffix = '', duration = 2000 }) {
  const [count, setCount] = useState(0)
  const ref = useRef(null)
  const [started, setStarted] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting && !started) setStarted(true) },
      { threshold: 0.3 }
    )
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [started])

  useEffect(() => {
    if (!started) return
    const startTime = performance.now()
    function animate(now) {
      const progress = Math.min((now - startTime) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setCount(Math.round(end * eased))
      if (progress < 1) requestAnimationFrame(animate)
    }
    requestAnimationFrame(animate)
  }, [started, end, duration])

  return <span ref={ref}>{count}{suffix}</span>
}

export default function LandingPage() {
  const navigate = useNavigate()

  const features = [
    {
      icon: Brain,
      title: 'Smart Predictions',
      desc: 'ML model analyzes attendance, marks and GPA to predict academic outcomes',
      color: '#4F46E5',
    },
    {
      icon: ShieldAlert,
      title: 'Risk Detection',
      desc: 'Automatically flags at-risk students before it\'s too late',
      color: '#EF4444',
    },
    {
      icon: Lightbulb,
      title: 'Smart Suggestions',
      desc: 'Personalized improvement recommendations for every student',
      color: '#F59E0B',
    },
  ]

  return (
    <div className="min-h-screen bg-bg relative overflow-hidden">
      {/* Gradient Mesh Background */}
      <div className="gradient-mesh" />

      {/* Floating orbs */}
      <div className="fixed top-20 left-10 w-72 h-72 rounded-full opacity-20 blur-3xl pointer-events-none"
        style={{ background: 'radial-gradient(circle, #4F46E5, transparent)' }} />
      <div className="fixed bottom-20 right-10 w-96 h-96 rounded-full opacity-15 blur-3xl pointer-events-none"
        style={{ background: 'radial-gradient(circle, #7C3AED, transparent)' }} />

      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-border/30">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #4F46E5, #7C3AED)' }}>
              <Shield className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold gradient-text">EduPredict</span>
          </div>

          <div className="hidden md:flex items-center gap-8">
            <a href="#home" className="text-sm font-medium text-text-secondary hover:text-text-primary transition-colors">Home</a>
            <a href="#features" className="text-sm font-medium text-text-secondary hover:text-text-primary transition-colors">Features</a>
            <a href="#stats" className="text-sm font-medium text-text-secondary hover:text-text-primary transition-colors">About</a>
          </div>

          <button
            onClick={() => navigate('/login')}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-primary/25 cursor-pointer"
            style={{ background: 'linear-gradient(135deg, #4F46E5, #7C3AED)' }}
          >
            Get Started
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section id="home" className="relative z-10 pt-32 pb-20 px-6">
        <div className="max-w-5xl mx-auto text-center">
          {/* ML Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card mb-8 float-animation fade-in">
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-text-secondary">Powered by Machine Learning</span>
            <Sparkles className="w-4 h-4 text-secondary" />
          </div>

          <h1 className="text-5xl md:text-7xl font-black tracking-tight mb-6 slide-up"
            style={{
              background: 'linear-gradient(135deg, #F1F5F9 0%, #4F46E5 40%, #7C3AED 60%, #06B6D4 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}>
            Predict. Detect. Improve.
          </h1>

          <p className="text-lg md:text-xl text-text-secondary max-w-2xl mx-auto mb-10 slide-up stagger-2" style={{ animationFillMode: 'forwards' }}>
            AI-powered student performance monitoring system for smarter academic decisions
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 slide-up stagger-3" style={{ animationFillMode: 'forwards' }}>
            <button
              onClick={() => navigate('/login')}
              className="group flex items-center gap-2 px-8 py-4 rounded-xl text-base font-semibold text-white transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-primary/30 cursor-pointer"
              style={{ background: 'linear-gradient(135deg, #4F46E5, #7C3AED)' }}
            >
              Student Login
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={() => navigate('/login')}
              className="group flex items-center gap-2 px-8 py-4 rounded-xl text-base font-semibold text-text-primary border-2 border-border hover:border-primary/50 transition-all duration-300 hover:scale-105 hover:bg-primary/5 cursor-pointer"
            >
              Faculty Login
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="relative z-10 py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <p className="text-sm font-semibold uppercase tracking-wider text-primary mb-3">Features</p>
            <h2 className="text-3xl md:text-4xl font-bold text-text-primary">Everything you need for academic excellence</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {features.map((f, idx) => (
              <div
                key={idx}
                className="group glass-card rounded-2xl p-8 hover:scale-[1.03] hover:-translate-y-2 transition-all duration-300 slide-up"
                style={{ animationDelay: `${idx * 150}ms`, animationFillMode: 'forwards', opacity: 0 }}
              >
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-6 transition-transform group-hover:scale-110"
                  style={{ background: `${f.color}15`, border: `1px solid ${f.color}30` }}>
                  <f.icon className="w-7 h-7" style={{ color: f.color }} />
                </div>
                <h3 className="text-xl font-bold text-text-primary mb-3">{f.title}</h3>
                <p className="text-sm text-text-secondary leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section id="stats" className="relative z-10 py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="glass-card rounded-3xl p-10 md:p-14"
            style={{ background: 'linear-gradient(135deg, rgba(79,70,229,0.08), rgba(124,58,237,0.08), rgba(6,182,212,0.05))' }}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-10 text-center">
              <div>
                <p className="text-4xl md:text-5xl font-black text-primary mb-2">
                  <AnimatedCounter end={500} suffix="+" />
                </p>
                <p className="text-sm text-text-secondary font-medium">Students Monitored</p>
              </div>
              <div>
                <p className="text-4xl md:text-5xl font-black text-accent mb-2">
                  <AnimatedCounter end={94} suffix="%" />
                </p>
                <p className="text-sm text-text-secondary font-medium">Prediction Accuracy</p>
              </div>
              <div>
                <p className="text-4xl md:text-5xl font-black text-success mb-2">
                  <AnimatedCounter end={3} suffix="x" />
                </p>
                <p className="text-sm text-text-secondary font-medium">Faster Intervention</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-border/30 py-8 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Shield className="w-5 h-5 text-primary" />
            <span className="text-sm font-semibold gradient-text">STUDENT PERFORMANCE PREDICTOR</span>
            <span className="text-sm text-text-secondary">© 2025</span>
          </div>
          <p className="text-xs text-text-secondary">Built with React + Supabase + ML</p>
        </div>
      </footer>
    </div>
  )
}
