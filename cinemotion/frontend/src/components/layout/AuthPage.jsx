import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuthStore } from '../../store/authStore'
import toast from 'react-hot-toast'

export default function AuthPage() {
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const { login, register, demoLogin, isLoading } = useAuthStore()
  const navigate = useNavigate()

  const inputStyle = {
    width: '100%', padding: '10px 14px', borderRadius: 8,
    background: 'var(--bg3)', border: '1px solid var(--border)',
    color: 'var(--text)', fontSize: 13, fontFamily: 'Syne, sans-serif',
    outline: 'none', transition: 'border-color 0.2s', marginBottom: 10
  }

  async function handleSubmit(e) {
    e.preventDefault()
    let result
    if (mode === 'login') {
      result = await login(email, password)
    } else {
      result = await register(email, password, name)
    }
    if (result.success) {
      navigate('/')
    } else {
      toast.error(result.error)
    }
  }

  function handleDemo() {
    demoLogin()
    navigate('/')
    toast.success('Welcome to CineMotion AI (Demo Mode)')
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--bg)', position: 'relative', overflow: 'hidden'
    }}>
      {/* Background effects */}
      <div style={{
        position: 'absolute', width: 600, height: 600, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(124,90,245,0.08) 0%, transparent 70%)',
        top: '20%', left: '30%', transform: 'translate(-50%, -50%)'
      }} />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{
          width: '100%', maxWidth: 400, padding: '40px 36px',
          background: 'var(--bg2)', border: '1px solid var(--border)',
          borderRadius: 16, position: 'relative', zIndex: 1
        }}
      >
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{
            width: 48, height: 48, background: 'var(--accent)', borderRadius: 10,
            display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px'
          }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="var(--bg)">
              <path d="M12 3L3 8v8l9 5 9-5V8L12 3z"/>
            </svg>
          </div>
          <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-1px' }}>CineMotion</h1>
          <p style={{ fontSize: 13, color: 'var(--text3)', marginTop: 4 }}>
            {mode === 'login' ? 'Sign in to your studio' : 'Create your account'}
          </p>
        </div>

        {/* Demo button */}
        <button
          onClick={handleDemo}
          style={{
            width: '100%', padding: '11px', borderRadius: 8, border: 'none',
            background: 'linear-gradient(135deg, var(--accent3), var(--blue))',
            color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer',
            fontFamily: 'Syne, sans-serif', marginBottom: 20,
            transition: 'all 0.2s'
          }}
        >
          ⚡ Try Demo — No Account Needed
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
          <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
          <span style={{ fontSize: 11, color: 'var(--text3)', fontFamily: 'DM Mono, monospace' }}>or</span>
          <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 2, background: 'var(--bg3)', borderRadius: 8, padding: 3, marginBottom: 20 }}>
          {['login', 'register'].map(m => (
            <button
              key={m}
              onClick={() => setMode(m)}
              style={{
                flex: 1, padding: '6px', borderRadius: 6, fontSize: 12, fontWeight: 600,
                border: 'none', cursor: 'pointer', fontFamily: 'Syne, sans-serif', transition: 'all 0.2s',
                background: mode === m ? 'var(--bg)' : 'transparent',
                color: mode === m ? 'var(--text)' : 'var(--text3)'
              }}
            >
              {m === 'login' ? 'Sign In' : 'Sign Up'}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          {mode === 'register' && (
            <input
              type="text" placeholder="Full Name" value={name}
              onChange={e => setName(e.target.value)}
              style={inputStyle} required
              onFocus={e => e.target.style.borderColor = 'var(--accent3)'}
              onBlur={e => e.target.style.borderColor = 'var(--border)'}
            />
          )}
          <input
            type="email" placeholder="Email" value={email}
            onChange={e => setEmail(e.target.value)}
            style={inputStyle} required
            onFocus={e => e.target.style.borderColor = 'var(--accent3)'}
            onBlur={e => e.target.style.borderColor = 'var(--border)'}
          />
          <input
            type="password" placeholder="Password" value={password}
            onChange={e => setPassword(e.target.value)}
            style={{ ...inputStyle, marginBottom: 16 }} required
            onFocus={e => e.target.style.borderColor = 'var(--accent3)'}
            onBlur={e => e.target.style.borderColor = 'var(--border)'}
          />
          <button
            type="submit" disabled={isLoading}
            style={{
              width: '100%', padding: 12, border: 'none', borderRadius: 8,
              background: 'var(--accent)', color: 'var(--bg)', fontSize: 14,
              fontWeight: 700, cursor: isLoading ? 'not-allowed' : 'pointer',
              fontFamily: 'Syne, sans-serif', opacity: isLoading ? 0.7 : 1,
              transition: 'all 0.2s'
            }}
          >
            {isLoading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>
      </motion.div>
    </div>
  )
}
