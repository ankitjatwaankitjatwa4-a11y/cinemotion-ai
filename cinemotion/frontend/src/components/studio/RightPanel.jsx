import React, { useState, useEffect, useRef } from 'react'
import { useGenerationStore } from '../../store/generationStore'
import { useAuthStore } from '../../store/authStore'
import toast from 'react-hot-toast'
import { io } from 'socket.io-client'

const PROG_STAGES = [
  'Initializing pipeline...', 'Running optical flow...', 'Frame interpolation...',
  'Temporal diffusion...', 'Face preservation...', 'AI segmentation...',
  'Upscaling output...', 'Encoding video...'
]

const PIPELINE_OPTIONS = [
  { key: 'faceLock', label: 'Face Lock' },
  { key: 'motionSmoothing', label: 'Motion Smoothing' },
  { key: 'frameStabilization', label: 'Frame Stabilization' },
  { key: 'depthAwareMotion', label: 'Depth-Aware Motion' },
  { key: 'speedRamping', label: 'Speed Ramping' },
  { key: 'aiUpscaling', label: 'AI Upscaling' },
]

function SliderControl({ label, value, onChange, min = 0, max = 100 }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
        <span style={{ fontSize: 12, color: 'var(--text2)', fontWeight: 500 }}>{label}</span>
        <span style={{
          fontSize: 12, fontFamily: 'DM Mono, monospace', color: 'var(--accent)',
          background: 'rgba(232,197,71,0.1)', padding: '1px 7px', borderRadius: 4
        }}>{value}</span>
      </div>
      <input type="range" min={min} max={max} value={value} onChange={e => onChange(Number(e.target.value))} />
    </div>
  )
}

function Toggle({ label, value, onChange }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
      <span style={{ fontSize: 12, color: 'var(--text2)' }}>{label}</span>
      <div
        onClick={() => onChange(!value)}
        style={{
          width: 36, height: 20, borderRadius: 99, cursor: 'pointer', position: 'relative',
          background: value ? 'var(--accent3)' : 'var(--bg3)',
          border: `1px solid ${value ? 'var(--accent3)' : 'var(--border)'}`,
          transition: 'all 0.2s'
        }}
      >
        <div style={{
          position: 'absolute', width: 14, height: 14, borderRadius: '50%',
          background: value ? '#fff' : 'var(--text3)',
          top: 2, left: value ? 18 : 2, transition: 'all 0.2s'
        }} />
      </div>
    </div>
  )
}

export default function RightPanel() {
  const store = useGenerationStore()
  const { user } = useAuthStore()
  const [promptTab, setPromptTab] = useState('pos')
  const [stageIdx, setStageIdx] = useState(0)
  const intervalRef = useRef(null)
  const socketRef = useRef(null)

  // Simulate generation progress (replace with real WebSocket in production)
  useEffect(() => {
    if (!store.isGenerating) { clearInterval(intervalRef.current); return }
    let pct = 0
    intervalRef.current = setInterval(() => {
      pct += Math.random() * 3 + 1
      const capped = Math.min(pct, 100)
      setStageIdx(Math.min(Math.floor(capped / 13), PROG_STAGES.length - 1))
      store.updateProgress(capped, PROG_STAGES[Math.min(Math.floor(capped / 13), PROG_STAGES.length - 1)])
      if (capped >= 100) {
        clearInterval(intervalRef.current)
        store.finishGeneration('simulated://output.mp4', `job_${Date.now()}`)
        toast.success('Video generated successfully!')
      }
    }, 120)
    return () => clearInterval(intervalRef.current)
  }, [store.isGenerating])

  function handleGenerate() {
    if (!store.inputFile) {
      toast.error('Please upload an image or video first')
      return
    }
    store.startGeneration()
    toast('Generation started — watch the progress below', { icon: '⚡' })
  }

  return (
    <div style={{
      width: 300, flexShrink: 0, borderLeft: '1px solid var(--border)',
      background: 'var(--bg)', display: 'flex', flexDirection: 'column',
      overflowY: 'auto', height: 'calc(100vh - 60px)', position: 'sticky', top: 60
    }}>
      {/* Stats */}
      <div style={{ padding: 16, borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
          {[
            { val: store.duration * store.fps, color: 'var(--accent)', label: 'Frames' },
            { val: `${store.duration}s`, color: 'var(--accent3)', label: 'Duration' },
            { val: store.resolution, color: 'var(--green)', label: 'Quality' }
          ].map(s => (
            <div key={s.label} style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 8, padding: '8px 10px', textAlign: 'center' }}>
              <div style={{ fontSize: 16, fontWeight: 700, fontFamily: 'DM Mono, monospace', color: s.color }}>{s.val}</div>
              <div style={{ fontSize: 10, color: 'var(--text3)', marginTop: 2 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Prompt */}
      <div style={{ padding: 16, borderBottom: '1px solid var(--border)' }}>
        <div style={{ fontSize: 10, fontFamily: 'DM Mono, monospace', color: 'var(--text3)', letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: 12 }}>Prompt</div>
        <div style={{ display: 'flex', gap: 2, background: 'var(--bg3)', borderRadius: 8, padding: 2, marginBottom: 12 }}>
          {[['pos', 'Positive'], ['neg', 'Negative'], ['sys', 'System']].map(([id, label]) => (
            <button
              key={id}
              onClick={() => setPromptTab(id)}
              style={{
                flex: 1, padding: '5px', borderRadius: 6, fontSize: 11, fontWeight: 600,
                border: 'none', cursor: 'pointer', fontFamily: 'Syne, sans-serif', transition: 'all 0.2s',
                background: promptTab === id ? 'var(--bg)' : 'transparent',
                color: promptTab === id ? 'var(--text)' : 'var(--text3)'
              }}
            >{label}</button>
          ))}
        </div>

        {promptTab === 'pos' && (
          <div>
            <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--green)', marginBottom: 6 }}>+ Motion prompt</div>
            <textarea
              value={store.positivePrompt}
              onChange={e => store.setPositivePrompt(e.target.value)}
              placeholder="Cinematic dolly shot, golden hour lighting, slow motion hair movement, volumetric fog..."
              rows={3}
              style={{
                width: '100%', background: 'var(--bg2)', border: '1px solid var(--border)',
                borderRadius: 10, padding: '10px 12px', fontSize: 12, color: 'var(--text)',
                fontFamily: 'Syne, sans-serif', resize: 'none', outline: 'none', lineHeight: 1.6
              }}
              onFocus={e => e.target.style.borderColor = 'var(--accent3)'}
              onBlur={e => e.target.style.borderColor = 'var(--border)'}
            />
          </div>
        )}
        {promptTab === 'neg' && (
          <div>
            <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--red)', marginBottom: 6 }}>− Avoid these</div>
            <textarea
              value={store.negativePrompt}
              onChange={e => store.setNegativePrompt(e.target.value)}
              rows={3}
              style={{
                width: '100%', background: 'var(--bg3)', border: '1px solid var(--border)',
                borderRadius: 10, padding: '10px 12px', fontSize: 12, color: 'var(--text)',
                fontFamily: 'Syne, sans-serif', resize: 'none', outline: 'none', lineHeight: 1.6
              }}
              onFocus={e => e.target.style.borderColor = 'var(--red)'}
              onBlur={e => e.target.style.borderColor = 'var(--border)'}
            />
          </div>
        )}
        {promptTab === 'sys' && (
          <div>
            <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text2)', marginBottom: 6 }}>System instructions</div>
            <textarea
              value={store.systemPrompt}
              onChange={e => store.setPositivePrompt(e.target.value)}
              rows={3}
              style={{
                width: '100%', background: 'var(--bg2)', border: '1px solid var(--border)',
                borderRadius: 10, padding: '10px 12px', fontSize: 12, color: 'var(--text)',
                fontFamily: 'Syne, sans-serif', resize: 'none', outline: 'none', lineHeight: 1.6
              }}
            />
          </div>
        )}
      </div>

      {/* Advanced */}
      <div style={{ padding: 16, borderBottom: '1px solid var(--border)' }}>
        <div style={{ fontSize: 10, fontFamily: 'DM Mono, monospace', color: 'var(--text3)', letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: 12 }}>Advanced</div>
        <SliderControl label="Physics Realism" value={store.physicsRealism} onChange={store.setPhysicsRealism} />
        <SliderControl label="Temporal Coherence" value={store.temporalCoherence} onChange={store.setTemporalCoherence} />
        <SliderControl label="Motion Blur" value={store.motionBlur} onChange={store.setMotionBlur} />
        <div style={{ marginBottom: 12 }}>
          <div style={{ fontSize: 10, fontFamily: 'DM Mono, monospace', color: 'var(--text3)', letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: 8 }}>FPS Override</div>
          <select value={store.fps} onChange={e => store.setFps(Number(e.target.value))}>
            <option value={24}>24fps (Cinematic)</option>
            <option value={30}>30fps (Standard)</option>
            <option value={60}>60fps (Smooth)</option>
            <option value={120}>120fps (Slow-Mo)</option>
          </select>
        </div>
        <div>
          <div style={{ fontSize: 10, fontFamily: 'DM Mono, monospace', color: 'var(--text3)', letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: 8 }}>Seed</div>
          <div style={{ display: 'flex', gap: 6 }}>
            <input
              type="number"
              value={store.seed}
              onChange={e => store.setSeed(Number(e.target.value))}
              style={{
                flex: 1, background: 'var(--bg2)', border: '1px solid var(--border)',
                borderRadius: 7, padding: '7px 10px', fontSize: 12,
                fontFamily: 'DM Mono, monospace', color: 'var(--text)', outline: 'none'
              }}
            />
            <button
              onClick={store.randomizeSeed}
              style={{
                padding: '7px 10px', border: '1px solid var(--border)', borderRadius: 7,
                background: 'var(--bg2)', color: 'var(--text2)', fontSize: 14, cursor: 'pointer', transition: 'all 0.2s'
              }}
            >🎲</button>
          </div>
        </div>
      </div>

      {/* Pipeline Toggles */}
      <div style={{ padding: 16, borderBottom: '1px solid var(--border)' }}>
        <div style={{ fontSize: 10, fontFamily: 'DM Mono, monospace', color: 'var(--text3)', letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: 12 }}>Pipeline Options</div>
        {PIPELINE_OPTIONS.map(opt => (
          <Toggle
            key={opt.key}
            label={opt.label}
            value={store[opt.key]}
            onChange={() => store.toggleOption(opt.key)}
          />
        ))}
      </div>

      {/* Generate Button */}
      <div style={{ padding: 16, borderBottom: '1px solid var(--border)' }}>
        <button
          onClick={handleGenerate}
          disabled={store.isGenerating}
          style={{
            width: '100%', padding: 14, border: 'none', borderRadius: 10,
            background: store.isGenerating ? 'var(--bg3)' : 'var(--accent)',
            color: store.isGenerating ? 'var(--text3)' : 'var(--bg)',
            fontSize: 14, fontWeight: 700, cursor: store.isGenerating ? 'not-allowed' : 'pointer',
            fontFamily: 'Syne, sans-serif', transition: 'all 0.3s',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            position: 'relative', overflow: 'hidden'
          }}
        >
          {!store.isGenerating && (
            <div style={{
              position: 'absolute', inset: 0,
              background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent)',
              transform: 'translateX(-100%)',
              animation: 'shimmer 2s infinite'
            }} />
          )}
          <span>{store.isGenerating ? `${Math.floor(store.progress)}%` : '⚡'}</span>
          {store.isGenerating ? store.progressStage : 'Generate Video'}
        </button>

        {store.isGenerating && (
          <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 8, padding: 12, marginTop: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 11 }}>
              <span style={{ color: 'var(--text2)' }}>{store.progressStage}</span>
              <span style={{ fontFamily: 'DM Mono, monospace', color: 'var(--accent)' }}>{Math.floor(store.progress)}%</span>
            </div>
            <div style={{ height: 4, background: 'var(--bg3)', borderRadius: 99, overflow: 'hidden' }}>
              <div style={{
                height: '100%', width: `${store.progress}%`,
                background: 'linear-gradient(90deg, var(--accent3), var(--accent))',
                borderRadius: 99, transition: 'width 0.3s'
              }} />
            </div>
          </div>
        )}

        {store.generatedVideoUrl && !store.isGenerating && (
          <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
            <button
              style={{
                flex: 1, padding: '8px', border: '1px solid var(--green)', borderRadius: 8,
                background: 'rgba(46,213,115,0.1)', color: 'var(--green)',
                fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'Syne, sans-serif'
              }}
            >⬇ Download</button>
            <button
              onClick={store.resetGeneration}
              style={{
                padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 8,
                background: 'var(--bg2)', color: 'var(--text3)',
                fontSize: 12, cursor: 'pointer', fontFamily: 'Syne, sans-serif'
              }}
            >↺</button>
          </div>
        )}
      </div>

      {/* History */}
      <div style={{ padding: 16 }}>
        <div style={{ fontSize: 10, fontFamily: 'DM Mono, monospace', color: 'var(--text3)', letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: 12 }}>Recent Generations</div>
        {store.history.length === 0 ? (
          <div style={{ fontSize: 12, color: 'var(--text3)', textAlign: 'center', padding: '16px 0' }}>No generations yet</div>
        ) : (
          store.history.slice(0, 5).map((item, i) => (
            <div key={item.id} style={{
              display: 'flex', gap: 8, alignItems: 'center', padding: 8,
              background: 'var(--bg2)', border: '1px solid var(--border)',
              borderRadius: 8, marginBottom: 6, cursor: 'pointer', transition: 'all 0.2s'
            }}
              onMouseOver={e => e.currentTarget.style.borderColor = 'var(--border2)'}
              onMouseOut={e => e.currentTarget.style.borderColor = 'var(--border)'}
            >
              <div style={{ width: 50, height: 30, background: 'var(--bg3)', borderRadius: 4, flexShrink: 0 }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 11, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {item.prompt || 'Cinematic generation'}
                </div>
                <div style={{ fontSize: 10, color: 'var(--text3)', marginTop: 2, fontFamily: 'DM Mono, monospace' }}>
                  {item.duration}s · {item.resolution}
                </div>
              </div>
              <span style={{ fontSize: 9, padding: '2px 6px', borderRadius: 4, background: 'var(--green)', color: 'var(--bg)', fontWeight: 700, flexShrink: 0 }}>Done</span>
            </div>
          ))
        )}
      </div>

      <style>{`@keyframes shimmer { to { transform: translateX(200%); } }`}</style>
    </div>
  )
}
