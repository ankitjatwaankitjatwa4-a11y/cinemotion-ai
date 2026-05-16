import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import Navbar from './components/layout/Navbar'
import Studio from './components/studio/Studio'
import Gallery from './components/gallery/Gallery'
import Compare from './components/compare/Compare'
import ApiDocs from './components/api/ApiDocs'
import Dashboard from './components/layout/Dashboard'
import AuthPage from './components/layout/AuthPage'
import { useAuthStore } from './store/authStore'

function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuthStore()
  return isAuthenticated ? children : <Navigate to="/auth" replace />
}

export default function App() {
  const { isAuthenticated } = useAuthStore()

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      {isAuthenticated && <Navbar />}
      <AnimatePresence mode="wait">
        <Routes>
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/" element={<ProtectedRoute><Studio /></ProtectedRoute>} />
          <Route path="/gallery" element={<ProtectedRoute><Gallery /></ProtectedRoute>} />
          <Route path="/compare" element={<ProtectedRoute><Compare /></ProtectedRoute>} />
          <Route path="/api" element={<ProtectedRoute><ApiDocs /></ProtectedRoute>} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AnimatePresence>
    </div>
  )
}
