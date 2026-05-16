import React from 'react'
import { motion } from 'framer-motion'
import { useAuthStore } from '../../store/authStore'
import { useGenerationStore } from '../../store/generationStore'
import { useNavigate } from 'react-router-dom'

export default function Dashboard() {
  const { user, logout } = useAuthStore()
  const { history } = useGenerationStore()
  const navigate = useNavigate()

  const stats = [
    { label: 'Videos Generated', val: history.length + 47, color: 'var(--accent)' },
    { label: 'Credits Remaining', val: user?.credits?.toLocaleString() || '4,820', color: 'var(--accent3)' },
    { label: 'GPU Hours Used', val: '12.4h', color: 'var(--accent2)' },
    { label: 'Storage Used', val: '18.2GB', color: 'var(--green)' },
  ]

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ padding: '40px 32px', marginTop: 60, maxWidth: 900, margin: '60px auto 0' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 40 }}>
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 800, letterSpacing: '-1.5px' }}>
            Welcome back, {user?.name?.split(' ')[0] || 'Creator'}
          </h1>
          <p style={{ color: 'var(--text3)', fontSize: 14, marginTop: 6 }}>{user?.email} · Pro Plan</p>
        </div>
        <button
          onClick={() => { logout(); navigate('/auth') }}
          style={{ padding: '8px 16px', border: '1px solid var(--red)', borderRadius: 8, background: 'transparent', color: 'var(--red)', fontSize: 13, cursor: 'pointer', fontFamily: 'Syne, sans-serif' }}
        >Sign Out</button>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 32 }}>
        {stats.map(s => (
          <div key={s.label} style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 12, padding: '16px 18px' }}>
            <div style={{ fontSize: 28, fontWeight: 700, fontFamily: 'DM Mono, monospace', color: s.color, marginBottom: 6 }}>{s.val}</div>
            <div style={{ fontSize: 12, color: 'var(--text3)' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Plan */}
      <div style={{ background: 'var(--bg2)', border: '1px solid rgba(124,90,245,0.3)', borderRadius: 12, padding: '24px', marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: 11, fontFamily: 'DM Mono, monospace', color: 'var(--accent3)', marginBottom: 8 }}>CURRENT PLAN</div>
            <h3 style={{ fontSize: 22, fontWeight: 700 }}>Pro Plan</h3>
            <p style={{ fontSize: 13, color: 'var(--text3)', marginTop: 6 }}>5,000 credits/mo · 4K export · Priority queue · API access</p>
          </div>
          <button style={{ padding: '10px 20px', border: 'none', borderRadius: 8, background: 'linear-gradient(135deg, var(--accent3), var(--blue))', color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'Syne, sans-serif' }}>
            Upgrade to Enterprise
          </button>
        </div>
        <div style={{ marginTop: 16, height: 4, background: 'var(--bg3)', borderRadius: 99, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: '36%', background: 'linear-gradient(90deg, var(--accent3), var(--accent))', borderRadius: 99 }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: 11, fontFamily: 'DM Mono, monospace', color: 'var(--text3)' }}>
          <span>1,800 credits used</span><span>5,000 credits total</span>
        </div>
      </div>

      {/* Recent */}
      <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 16 }}>Recent Activity</h2>
      {history.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text3)', background: 'var(--bg2)', borderRadius: 12, border: '1px solid var(--border)' }}>
          <div style={{ fontSize: 32, marginBottom: 12 }}>🎬</div>
          <p>No generations yet. <span onClick={() => navigate('/')} style={{ color: 'var(--accent)', cursor: 'pointer' }}>Start creating!</span></p>
        </div>
      ) : (
        <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 12, overflow: 'hidden' }}>
          {history.slice(0, 8).map((item, i) => (
            <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '12px 16px', borderBottom: i < history.length - 1 ? '1px solid var(--border)' : 'none' }}>
              <div style={{ width: 60, height: 36, background: 'var(--bg3)', borderRadius: 6 }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{item.prompt || 'Generated video'}</div>
                <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 3 }}>{item.style} · {item.duration}s · {item.resolution}</div>
              </div>
              <span style={{ fontSize: 9, padding: '3px 8px', borderRadius: 4, background: 'var(--green)', color: 'var(--bg)', fontWeight: 700 }}>Done</span>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  )
}
