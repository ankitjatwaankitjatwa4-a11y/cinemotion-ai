import React, { useState, useRef, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useGenerationStore } from '../../store/generationStore'

const TIMELINE_STAGES = ['Camera', 'Motion', 'Audio', 'FX']
const TIMELINE_COLORS = ['var(--accent3)', 'var(--accent)', 'var(--accent2)', 'var(--green)']

export default function CanvasArea() {
  const store = useGenerationStore()
  const [playhead, setPlayhead] = useState(42)
  const [playing, setPlaying] = useState(false)
  const [keyframes, setKeyframes] = useState([true, true, false, false, false])
  const rafRef = useRef(null)
  const timelineRef = useRef(null)

  const timeStr = useCallback((pct) => {
    const sec = (pct / 100) * store.duration
    return `0:${sec.toFixed(1).padStart(4, '0')}`
  }, [store.duration])

  useEffect(() => {
    if (!playing) { cancelAnimationFrame(rafRef.current); return }
    const animate = () => {
      setPlayhead(p => {
        const next = p + 0.15
        return next > 100 ? 0 : next
      })
      rafRef.current = requestAnimationFrame(animate)
    }
    rafRef.current = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(rafRef.current)
  }, [playing])

  function scrub(e) {
    const rect = timelineRef.current?.getBoundingClientRect()
    if (!rect) return
    const pct = Math.max(0, Math.min(100, (e.clientX - rect.left) / rect.width * 100))
    setPlayhead(pct)
  }

  function addKeyframe() {
    setKeyframes(prev => {
      const idx = prev.findIndex(k => !k)
      if (idx === -1) return prev
      const next = [...prev]; next[idx] = true; return next
    })
  }

  const ToolBtn = ({ children, color, onClick }) => (
    <button
      onClick={onClick}
      style={{
        padding: '6px 12px', border: `1px solid ${color || 'var(--border)'}`,
        borderRadius: 7, background: 'var(--bg2)', color: color || 'var(--text2)',
        fontSize: 12, cursor: 'pointer', display: 'flex', alignItems: 'center',
        gap: 5, fontFamily: 'Syne, sans-serif', fontWeight: 500, transition: 'all 0.2s'
      }}
    >{children}</button>
  )

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: 'var(--bg)', overflow: 'hidden' }}>
      {/* Toolbar */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '10px 20px', borderBottom: '1px solid var(--border)', background: 'var(--bg)'
      }}>
        <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
          <ToolBtn>✏️ Edit</ToolBtn>
          <ToolBtn>🎭 Mask</ToolBtn>
          <ToolBtn>✂️ Crop</ToolBtn>
          <div style={{ width: 1, height: 22, background: 'var(--border)', margin: '0 4px' }} />
          <ToolBtn>🎞 LUT</ToolBtn>
          <ToolBtn>🎨 Color</ToolBtn>
          <ToolBtn>🔊 Audio</ToolBtn>
          <div style={{ width: 1, height: 22, background: 'var(--border)', margin: '0 4px' }} />
          <ToolBtn>▶ Preview</ToolBtn>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span style={{ fontSize: 11, fontFamily: 'DM Mono, monospace', color: 'var(--text3)' }}>
            Frame {Math.floor(playhead * store.duration * 0.24)} / {store.duration * 24}
          </span>
          <div style={{ width: 1, height: 22, background: 'var(--border)' }} />
          <span style={{ fontSize: 11, fontFamily: 'DM Mono, monospace', color: 'var(--green)', display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--green)', display: 'inline-block' }} />
            GPU Active
          </span>
        </div>
      </div>

      {/* Preview */}
      <div style={{
        flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 32, position: 'relative', overflow: 'hidden'
      }}>
        {/* BG glow */}
        <div style={{
          position: 'absolute', inset: 0,
          background: 'radial-gradient(ellipse at 30% 50%, rgba(124,90,245,0.06) 0%, transparent 60%), radial-gradient(ellipse at 70% 50%, rgba(232,197,71,0.04) 0%, transparent 60%)'
        }} />

        <div style={{
          width: '100%', maxWidth: 720, aspectRatio: '16/9',
          background: 'var(--bg2)', border: '1px solid var(--border2)',
          borderRadius: 14, position: 'relative', overflow: 'hidden',
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          {/* Labels */}
          <div style={{
            position: 'absolute', top: 14, left: 14,
            background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)',
            border: '1px solid var(--border)', borderRadius: 6,
            padding: '4px 10px', fontSize: 10, fontFamily: 'DM Mono, monospace', color: 'var(--text2)',
            display: 'flex', alignItems: 'center', gap: 5, zIndex: 2
          }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--red)', display: 'inline-block', animation: 'pulse 1.5s infinite' }} />
            PREVIEW
          </div>
          <div style={{
            position: 'absolute', top: 14, right: 14,
            background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)',
            border: '1px solid var(--border)', borderRadius: 6,
            padding: '4px 10px', fontSize: 10, fontFamily: 'DM Mono, monospace', color: 'var(--accent)', zIndex: 2
          }}>
            {store.resolution} · {store.fps}fps
          </div>

          <AnimatePresence mode="wait">
            {store.generatedVideoUrl ? (
              <motion.div
                key="generated"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                style={{ position: 'absolute', inset: 0 }}
              >
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(160deg, #0a0a1e 0%, #0d1a28 40%, #0a1208 100%)' }} />
                <GeneratedScene playhead={playhead} />
                <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '35%', background: 'linear-gradient(to top, #0a0a0a, transparent)' }} />
                <div style={{ position: 'absolute', bottom: 16, left: 16, fontSize: 10, fontFamily: 'DM Mono, monospace', color: 'rgba(255,255,255,0.25)' }}>
                  CineMotion AI · {store.stylePreset} · {store.resolution}
                </div>
              </motion.div>
            ) : store.isGenerating ? (
              <motion.div key="generating" initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ textAlign: 'center', zIndex: 1 }}>
                <GeneratingAnimation progress={store.progress} stage={store.progressStage} />
              </motion.div>
            ) : (
              <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ textAlign: 'center', zIndex: 1, padding: 24 }}>
                <div style={{
                  width: 64, height: 64, background: 'var(--bg3)', border: '1px solid var(--border2)',
                  borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px'
                }}>
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--text3)" strokeWidth="1">
                    <rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>
                  </svg>
                </div>
                <h3 style={{ fontSize: 18, fontWeight: 700, color: 'var(--text2)', marginBottom: 8 }}>Ready to Generate</h3>
                <p style={{ fontSize: 13, color: 'var(--text3)', maxWidth: 300, lineHeight: 1.6 }}>
                  Upload an image or video, configure your motion parameters, and click Generate
                </p>
                <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 16, flexWrap: 'wrap' }}>
                  {['🔥 GPU Ready', '⚡ Fast Queue', '🎯 High Fidelity'].map(tag => (
                    <span key={tag} style={{
                      fontSize: 11, fontFamily: 'DM Mono, monospace', padding: '3px 10px',
                      background: 'var(--bg3)', border: '1px solid var(--border)',
                      borderRadius: 6, color: 'var(--text3)'
                    }}>{tag}</span>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Timeline */}
      <div style={{ height: 140, borderTop: '1px solid var(--border)', background: 'var(--bg)', display: 'flex', flexDirection: 'column' }}>
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '8px 16px', borderBottom: '1px solid var(--border)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 10, fontFamily: 'DM Mono, monospace', color: 'var(--text3)', letterSpacing: 1 }}>TIMELINE</span>
            <button
              onClick={addKeyframe}
              style={{
                padding: '2px 8px', fontSize: 10, border: '1px solid var(--border)',
                borderRadius: 4, background: 'var(--bg2)', color: 'var(--text3)',
                cursor: 'pointer', fontFamily: 'Syne, sans-serif'
              }}
            >+ Keyframe</button>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {keyframes.map((set, i) => (
              <div
                key={i}
                style={{
                  width: 8, height: 8, borderRadius: '50%',
                  border: `1.5px solid ${set ? 'var(--accent3)' : 'var(--border2)'}`,
                  background: set ? 'var(--accent3)' : 'transparent',
                  cursor: 'pointer', transition: 'all 0.2s'
                }}
              />
            ))}
            <div style={{ width: 1, height: 16, background: 'var(--border)', margin: '0 4px' }} />
            <span style={{ fontSize: 10, fontFamily: 'DM Mono, monospace', padding: '3px 7px', border: '1px solid var(--border)', borderRadius: 4, background: 'var(--bg2)', color: 'var(--text3)' }}>0:00</span>
            <span style={{ fontSize: 10, fontFamily: 'DM Mono, monospace', padding: '3px 7px', border: '1px solid var(--accent)', borderRadius: 4, background: 'rgba(232,197,71,0.1)', color: 'var(--accent)' }}>
              {timeStr(playhead)}
            </span>
            <span style={{ fontSize: 10, fontFamily: 'DM Mono, monospace', padding: '3px 7px', border: '1px solid var(--border)', borderRadius: 4, background: 'var(--bg2)', color: 'var(--text3)' }}>
              0:{store.duration.toFixed(0).padStart(2, '0')}
            </span>
          </div>
        </div>

        <div style={{ flex: 1, padding: '8px 16px', display: 'flex', gap: 8, alignItems: 'center' }}>
          {/* Track labels */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, width: 60, flexShrink: 0 }}>
            {TIMELINE_STAGES.map(s => (
              <div key={s} style={{ fontSize: 10, color: 'var(--text3)', fontFamily: 'DM Mono, monospace', height: 16, display: 'flex', alignItems: 'center' }}>{s}</div>
            ))}
          </div>

          {/* Ruler */}
          <div
            ref={timelineRef}
            onClick={scrub}
            style={{
              flex: 1, height: 80, background: 'var(--bg2)', border: '1px solid var(--border)',
              borderRadius: 8, position: 'relative', overflow: 'hidden', cursor: 'pointer'
            }}
          >
            {/* Tick marks */}
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 16, display: 'flex', justifyContent: 'space-between', padding: '0 8px' }}>
              {Array.from({ length: store.duration / 2 + 1 }, (_, i) => (
                <span key={i} style={{ fontSize: 9, fontFamily: 'DM Mono, monospace', color: 'var(--text3)' }}>{i * 2}s</span>
              ))}
            </div>

            {/* Track bars */}
            {TIMELINE_STAGES.map((_, i) => (
              <div key={i} style={{
                position: 'absolute', bottom: 6 + i * 16, left: 8, right: 8, height: 12,
                background: `${TIMELINE_COLORS[i]}25`,
                border: `1px solid ${TIMELINE_COLORS[i]}40`,
                borderRadius: 4
              }} />
            ))}

            {/* Playhead */}
            <div style={{
              position: 'absolute', top: 0, bottom: 0, left: `${playhead}%`,
              width: 2, background: 'var(--accent)', borderRadius: 99, zIndex: 2,
              transition: playing ? 'none' : 'left 0.05s'
            }}>
              <div style={{
                position: 'absolute', top: -4, left: '50%', transform: 'translateX(-50%)',
                width: 10, height: 10, background: 'var(--accent)', borderRadius: '50%'
              }} />
            </div>
          </div>

          {/* Playback controls */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, width: 32, flexShrink: 0 }}>
            <button
              onClick={() => setPlaying(p => !p)}
              style={{
                padding: 4, border: '1px solid var(--border)', borderRadius: 5,
                background: playing ? 'var(--accent3)' : 'var(--bg2)',
                cursor: 'pointer', fontSize: 12, display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}
            >{playing ? '⏸' : '▶'}</button>
            <button onClick={() => setPlayhead(0)} style={{ padding: 4, border: '1px solid var(--border)', borderRadius: 5, background: 'var(--bg2)', cursor: 'pointer', fontSize: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>⟪</button>
            <button onClick={() => setPlayhead(100)} style={{ padding: 4, border: '1px solid var(--border)', borderRadius: 5, background: 'var(--bg2)', cursor: 'pointer', fontSize: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>⟫</button>
          </div>
        </div>
      </div>
    </div>
  )
}

function GeneratingAnimation({ progress, stage }) {
  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ position: 'relative', width: 80, height: 80, margin: '0 auto 20px' }}>
        <svg viewBox="0 0 80 80" style={{ width: 80, height: 80, transform: 'rotate(-90deg)' }}>
          <circle cx="40" cy="40" r="34" fill="none" stroke="var(--bg3)" strokeWidth="4" />
          <circle
            cx="40" cy="40" r="34" fill="none" stroke="var(--accent)" strokeWidth="4"
            strokeDasharray={`${2 * Math.PI * 34}`}
            strokeDashoffset={`${2 * Math.PI * 34 * (1 - progress / 100)}`}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 0.3s' }}
          />
        </svg>
        <div style={{
          position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 16, fontWeight: 700, fontFamily: 'DM Mono, monospace', color: 'var(--accent)'
        }}>{Math.floor(progress)}%</div>
      </div>
      <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text2)', marginBottom: 6 }}>{stage}</div>
      <div style={{ display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap' }}>
        {['optical flow', 'frame interp', 'face lock', 'upscale'].map(t => (
          <span key={t} style={{
            fontSize: 10, fontFamily: 'DM Mono, monospace', padding: '2px 8px',
            background: 'rgba(124,90,245,0.15)', border: '1px solid rgba(124,90,245,0.3)',
            borderRadius: 4, color: 'var(--accent3)'
          }}>{t}</span>
        ))}
      </div>
    </div>
  )
}

function GeneratedScene({ playhead }) {
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      {Array.from({ length: 25 }, (_, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            width: Math.random() * 3 + 1,
            height: Math.random() * 3 + 1,
            borderRadius: '50%',
            background: '#ffffff',
            opacity: Math.random() * 0.4 + 0.1,
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            animation: `float ${Math.random() * 8 + 4}s linear infinite`,
            animationDelay: `-${Math.random() * 8}s`
          }}
        />
      ))}
      <style>{`@keyframes float { 0% { transform: translateY(0) scale(1); opacity: 0.3; } 50% { opacity: 0.6; } 100% { transform: translateY(-120px) scale(0.5); opacity: 0; } }`}</style>
    </div>
  )
}
