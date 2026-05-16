import React from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuthStore } from '../../store/authStore'

const TABS = [
  { label: 'Studio', path: '/' },
  { label: 'Gallery', path: '/gallery' },
  { label: 'Compare', path: '/compare' },
  { label: 'API', path: '/api' },
]

export default function Navbar() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuthStore()

  return (
    <motion.nav
      initial={{ y: -60 }}
      animate={{ y: 0 }}
      style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 900,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 32px', height: '60px',
        background: 'var(--bg)', borderBottom: '1px solid var(--border)',
        backdropFilter: 'blur(20px)'
      }}
    >
      {/* Logo */}
      <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
        <div style={{
          width: 32, height: 32, background: 'var(--accent)', borderRadius: 6,
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="var(--bg)">
            <path d="M12 3L3 8v8l9 5 9-5V8L12 3z"/>
          </svg>
        </div>
        <span style={{ fontSize: 17, fontWeight: 700, letterSpacing: '-0.5px', color: 'var(--text)' }}>
          CineMotion
        </span>
        <span style={{
          fontSize: 10, fontFamily: 'DM Mono, monospace', color: 'var(--accent)',
          background: 'rgba(232,197,71,0.12)', border: '1px solid rgba(232,197,71,0.3)',
          padding: '2px 7px', borderRadius: 99
        }}>AI</span>
      </Link>

      {/* Nav Tabs */}
      <div style={{
        display: 'flex', gap: 2, background: 'var(--bg3)',
        border: '1px solid var(--border)', borderRadius: 10, padding: 3
      }}>
        {TABS.map(tab => {
          const active = location.pathname === tab.path
          return (
            <Link
              key={tab.path}
              to={tab.path}
              style={{
                padding: '6px 16px', borderRadius: 7, fontSize: 13, fontWeight: active ? 600 : 500,
                color: active ? 'var(--bg)' : 'var(--text2)',
                background: active ? 'var(--accent)' : 'transparent',
                textDecoration: 'none', transition: 'all 0.2s'
              }}
            >
              {tab.label}
            </Link>
          )
        })}
      </div>

      {/* Right */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <span style={{
          fontSize: 11, fontFamily: 'DM Mono, monospace',
          background: 'linear-gradient(135deg, var(--accent3), var(--blue))',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          fontWeight: 600, padding: '4px 10px',
          border: '1px solid rgba(124,90,245,0.3)', borderRadius: 99
        }}>PRO</span>
        <span style={{ fontSize: 12, fontFamily: 'DM Mono, monospace', color: 'var(--text3)' }}>
          {user?.credits?.toLocaleString() || 0} credits
        </span>
        <button
          onClick={() => navigate('/dashboard')}
          style={{
            padding: '7px 16px', border: '1px solid var(--border2)', borderRadius: 8,
            background: 'transparent', color: 'var(--text2)', fontSize: 13, cursor: 'pointer',
            fontFamily: 'Syne, sans-serif', transition: 'all 0.2s'
          }}
          onMouseOver={e => { e.target.style.borderColor = 'var(--accent)'; e.target.style.color = 'var(--accent)' }}
          onMouseOut={e => { e.target.style.borderColor = 'var(--border2)'; e.target.style.color = 'var(--text2)' }}
        >
          {user?.name || 'Dashboard'}
        </button>
        <button
          onClick={() => navigate('/gallery')}
          style={{
            padding: '7px 18px', border: 'none', borderRadius: 8,
            background: 'var(--accent)', color: 'var(--bg)', fontSize: 13,
            fontWeight: 600, cursor: 'pointer', fontFamily: 'Syne, sans-serif', transition: 'all 0.2s'
          }}
        >
          Export
        </button>
      </div>
    </motion.nav>
  )
}
