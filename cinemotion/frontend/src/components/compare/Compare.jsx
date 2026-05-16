import React, { useState, useRef } from 'react'
import { motion } from 'framer-motion'

export default function Compare() {
  const [sliderPos, setSliderPos] = useState(50)
  const [dragging, setDragging] = useState(false)
  const wrapRef = useRef(null)

  function handleMove(e) {
    if (!dragging) return
    const rect = wrapRef.current?.getBoundingClientRect()
    if (!rect) return
    const clientX = e.touches ? e.touches[0].clientX : e.clientX
    const pct = Math.max(5, Math.min(95, (clientX - rect.left) / rect.width * 100))
    setSliderPos(pct)
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ padding: '40px 32px', marginTop: 60 }}>
      <h1 style={{ fontSize: 36, fontWeight: 800, letterSpacing: '-1.5px', marginBottom: 8 }}>Before / After</h1>
      <p style={{ color: 'var(--text3)', marginBottom: 32, fontSize: 14 }}>Drag the handle to compare original input vs AI-generated output</p>

      <div
        ref={wrapRef}
        onMouseMove={handleMove}
        onMouseDown={() => setDragging(true)}
        onMouseUp={() => setDragging(false)}
        onMouseLeave={() => setDragging(false)}
        onTouchMove={handleMove}
        onTouchStart={() => setDragging(true)}
        onTouchEnd={() => setDragging(false)}
        style={{
          position: 'relative', aspectRatio: '16/9', background: 'var(--bg3)',
          borderRadius: 14, overflow: 'hidden', border: '1px solid var(--border)',
          cursor: dragging ? 'col-resize' : 'ew-resize', userSelect: 'none'
        }}
      >
        {/* Before */}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, #1a1230 0%, #0a0a14 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.25)' }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🖼</div>
            <div style={{ fontSize: 13, fontFamily: 'DM Mono, monospace' }}>Original Input</div>
          </div>
        </div>

        {/* After (clips from right) */}
        <div style={{
          position: 'absolute', top: 0, right: 0, bottom: 0,
          width: `${100 - sliderPos}%`, overflow: 'hidden',
          background: 'linear-gradient(135deg, #0d1a12 0%, #0a140c 100%)',
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <div style={{
            position: 'absolute', left: 0, top: 0, bottom: 0,
            width: `${(100 / (100 - sliderPos)) * 100}%`,
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.25)' }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>🎬</div>
              <div style={{ fontSize: 13, fontFamily: 'DM Mono, monospace' }}>Generated Output</div>
            </div>
          </div>
        </div>

        {/* Handle */}
        <div
          style={{
            position: 'absolute', top: 0, bottom: 0, left: `${sliderPos}%`,
            width: 2, background: '#ffffff', transform: 'translateX(-50%)', zIndex: 2, cursor: 'col-resize'
          }}
        >
          <div style={{
            position: 'absolute', top: '50%', left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 36, height: 36, background: '#ffffff', borderRadius: '50%',
            boxShadow: '0 4px 20px rgba(0,0,0,0.5)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 14, color: '#000'
          }}>⟺</div>
        </div>

        {/* Labels */}
        <div style={{ position: 'absolute', bottom: 12, left: 12, background: 'rgba(0,0,0,0.7)', borderRadius: 5, padding: '3px 10px', fontSize: 11, fontFamily: 'DM Mono, monospace', color: '#fff', zIndex: 3 }}>Before</div>
        <div style={{ position: 'absolute', bottom: 12, right: 12, background: 'rgba(232,197,71,0.2)', border: '1px solid rgba(232,197,71,0.4)', borderRadius: 5, padding: '3px 10px', fontSize: 11, fontFamily: 'DM Mono, monospace', color: 'var(--accent)', zIndex: 3 }}>After</div>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 24 }}>
        <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 12, padding: '16px 20px' }}>
          <div style={{ fontSize: 11, fontFamily: 'DM Mono, monospace', color: 'var(--text3)', marginBottom: 10 }}>ORIGINAL INPUT</div>
          <div style={{ fontSize: 13, lineHeight: 2.2, color: 'var(--text2)' }}>
            Format: JPEG · 2048×1152<br/>Size: 1.2MB<br/>Color space: sRGB<br/>Type: Static image
          </div>
        </div>
        <div style={{ background: 'var(--bg2)', border: '1px solid rgba(232,197,71,0.2)', borderRadius: 12, padding: '16px 20px' }}>
          <div style={{ fontSize: 11, fontFamily: 'DM Mono, monospace', color: 'var(--accent)', marginBottom: 10 }}>GENERATED OUTPUT</div>
          <div style={{ fontSize: 13, lineHeight: 2.2, color: 'var(--text2)' }}>
            Format: MP4 H.265 · 1920×1080<br/>Duration: 10s · 24fps<br/>Size: 38.4MB<br/>Pipeline: CineMotion v3
          </div>
        </div>
      </div>
    </motion.div>
  )
}
