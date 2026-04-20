import React from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Shield } from 'lucide-react'

export default function Sidebar({ items, user, userType, onLogout }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [activeItem, setActiveItem] = React.useState(0)

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : '??'

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 flex flex-col z-40"
      style={{ background: 'linear-gradient(180deg, #1E293B 0%, #0F172A 100%)', borderRight: '1px solid rgba(71,85,105,0.4)' }}>
      
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-6 border-b border-border/40">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg, #4F46E5, #7C3AED)' }}>
          <Shield className="w-5 h-5 text-white" />
        </div>
        <span className="text-xl font-bold gradient-text">EduPredict</span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {items.map((item, idx) => {
          const Icon = item.icon
          const isActive = activeItem === idx
          return (
            <button
              key={idx}
              onClick={() => {
                setActiveItem(idx)
                if (item.onClick) item.onClick()
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer ${
                isActive
                  ? 'bg-primary/15 text-primary shadow-lg shadow-primary/5'
                  : 'text-text-secondary hover:bg-surface hover:text-text-primary'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'text-primary' : ''}`} />
              <span>{item.label}</span>
              {item.badge && (
                <span className="ml-auto px-2 py-0.5 text-xs rounded-full bg-danger/20 text-danger font-semibold">
                  {item.badge}
                </span>
              )}
            </button>
          )
        })}
      </nav>

      {/* User Profile */}
      <div className="p-4 border-t border-border/40">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white"
            style={{ background: 'linear-gradient(135deg, #4F46E5, #7C3AED)' }}>
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-text-primary truncate">{user?.name || 'User'}</p>
            <p className="text-xs text-text-secondary truncate">
              {userType === 'student' ? user?.roll_number : user?.department}
            </p>
          </div>
        </div>
        <button
          onClick={onLogout}
          className="w-full px-3 py-2 text-xs font-medium text-danger bg-danger/10 hover:bg-danger/20 rounded-lg transition-all duration-200 cursor-pointer"
        >
          Sign Out
        </button>
      </div>
    </aside>
  )
}
