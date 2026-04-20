import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import StudentDashboard from './pages/StudentDashboard'
import FacultyDashboard from './pages/FacultyDashboard'

function ProtectedStudentRoute({ children }) {
  const student = localStorage.getItem('loggedStudent')
  if (!student) return <Navigate to="/login" replace />
  return children
}

function ProtectedFacultyRoute({ children }) {
  const faculty = localStorage.getItem('loggedFaculty')
  if (!faculty) return <Navigate to="/login" replace />
  return children
}

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/student-dashboard"
          element={
            <ProtectedStudentRoute>
              <StudentDashboard />
            </ProtectedStudentRoute>
          }
        />
        <Route
          path="/faculty-dashboard"
          element={
            <ProtectedFacultyRoute>
              <FacultyDashboard />
            </ProtectedFacultyRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  )
}
