import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { useGenerationStore } from '../../store/generationStore'
import { useNavigate } from 'react-router-dom'

const DEMO_ITEMS = [
  { id: 1, title: 'Cinematic forest dolly', style: 'Cinematic', duration: '10s', res: '1080p', time: '2m ago', gradient: 'linear-gradient(135deg,#0a0a2e,#1a0a1e,#0a1a0a)' },
  { id: 2, title: 'Portrait walk cycle', style: 'Hyper Real', duration: '5s', res: '4K', time: '15m ago', gradient: 'linear-gradient(135deg,#0a1a2e,#1a2e0a,#2e0a1a)' },
  { id: 3, title: 'Anime dance preset', style: 'Anime', duration: '15s', res: '720p', time: '1h ago', gradient: 'linear-gradient(135deg,#1a0a2e,#2e1a0a,#0a2e1a)' },
  { id: 4, title: 'Sci-fi corridor orbit', style: 'Sci-Fi', duration: '8s', res: '4K', time: '3h ago', gradient: 'linear-gradient(135deg,#0a1e2e,#2e0a1e,#1e2e0a)' },
  { id: 5, title: 'Horror atmosphere', style: 'Realistic', duration: '12s', res: '1080p', time: 'Yesterday', gradient: 'linear-gradient(135deg,#1e0a0a,#0a0a1e,#0a1e0a)' },
  { id: 6, title: 'Fantasy landscape pan', style: 'Fantasy', duration: '20s', res: '4K', time: 'Yesterday', gradient: 'linear-gradient(135deg,#2e1a0a,#0a2e1a,#1a0a2e)' },
]

export default function Gallery() {
  const { history } = useGenerationStore()
  const navigate = useNavigate()
  const [filter, setFilter] = useState('all')
  const allItems = [...DEMO_ITEMS, ...history.map((h, i) => ({ id: `h${i}`, title: h.prompt || 'Generated video', style: h.style, duration: `${h.duration}s`, res: h.resolution, time: 'Recent', gradient: 'linear-gradient(135deg,#1a1a2e,#2e1a1a)' }))]

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ padding: '40px 32px', marginTop: 60 }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 32 }}>
        <div>
          <h1 style={{ fontSize: 36, fontWeight: 800, letterSpacing: '-1.5px' }}>Your Gallery</h1>
          <p style={{ color: 'var(--text3)', marginTop: 6, fontSize: 14 }}>
            {allItems.length} generations · 12.4GB used
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn-ghost" style={{ border: '1px solid var(--border2)', padding: '7px 16px', borderRadius: 8, background: 'transparent', color: 'var(--text2)', fontSize: 13, cursor: 'pointer', fontFamily: 'Syne, sans-serif' }}>↕ Sort: Newest</button>
          <button onClick={() => navigate('/')} style={{ padding: '7px 18px', border: 'none', borderRadius: 8, background: 'var(--accent)', color: 'var(--bg)', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'Syne, sans-serif' }}>+ New Project</button>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 28, flexWrap: 'wrap' }}>
        {['all', 'cinematic', 'realistic', 'anime', 'fantasy', 'sci-fi'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            style={{
              padding: '6px 14px', border: `1px solid ${filter === f ? 'var(--accent)' : 'var(--border)'}`,
              borderRadius: 99, fontSize: 12, fontWeight: 600, cursor: 'pointer',
              background: filter === f ? 'var(--accent)' : 'var(--bg2)',
              color: filter === f ? 'var(--bg)' : 'var(--text2)',
              fontFamily: 'Syne, sans-serif', transition: 'all 0.2s', textTransform: 'capitalize'
            }}
          >{f}</button>
        ))}
      </div>

      {/* Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
        {allItems.map((item, i) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            style={{ border: '1px solid var(--border)', borderRadius: 12, overflow: 'hidden', background: 'var(--bg2)', cursor: 'pointer', transition: 'all 0.2s' }}
            onMouseOver={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.transform = 'translateY(-2px)' }}
            onMouseOut={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'translateY(0)' }}
          >
            <div style={{ aspectRatio: '16/9', background: item.gradient, position: 'relative' }}>
              <div style={{
                position: 'absolute', bottom: 8, right: 8, background: 'rgba(0,0,0,0.7)',
                borderRadius: 4, padding: '2px 7px', fontSize: 10, fontFamily: 'DM Mono, monospace', color: '#fff'
              }}>{item.duration}</div>
              <div style={{
                position: 'absolute', top: 8, left: 8, background: 'rgba(0,0,0,0.7)',
                borderRadius: 4, padding: '2px 7px', fontSize: 10, fontFamily: 'DM Mono, monospace', color: 'var(--accent)'
              }}>{item.res}</div>
            </div>
            <div style={{ padding: '12px 14px' }}>
              <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.title}</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 11, color: 'var(--text3)' }}>{item.style} · {item.time}</span>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button style={{ padding: '3px 8px', border: '1px solid var(--border)', borderRadius: 5, background: 'transparent', color: 'var(--text3)', fontSize: 10, cursor: 'pointer' }}>Share</button>
                  <button style={{ padding: '3px 8px', border: '1px solid var(--accent)', borderRadius: 5, background: 'rgba(232,197,71,0.1)', color: 'var(--accent)', fontSize: 10, cursor: 'pointer' }}>⬇</button>
                </div>
              </div>
            </div>
          </motion.div>
        ))}

        {/* New project card */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={() => navigate('/')}
          style={{
            border: '2px dashed var(--border)', borderRadius: 12, cursor: 'pointer',
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            minHeight: 200, transition: 'all 0.2s'
          }}
          onMouseOver={e => { e.currentTarget.style.borderColor = 'var(--accent)' }}
          onMouseOut={e => { e.currentTarget.style.borderColor = 'var(--border)' }}
        >
          <div style={{ fontSize: 28, marginBottom: 8 }}>+</div>
          <div style={{ fontSize: 13, color: 'var(--text3)' }}>New Generation</div>
        </motion.div>
      </div>
    </motion.div>
  )
}
