import React, { useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { useGenerationStore } from '../../store/generationStore'
import toast from 'react-hot-toast'

const CAMERA_MOTIONS = [
  { id: 'pan', icon: '↔', label: 'PAN' },
  { id: 'tilt', icon: '↕', label: 'TILT' },
  { id: 'zoom', icon: '🔍', label: 'ZOOM' },
  { id: 'dolly', icon: '⟷', label: 'DOLLY' },
  { id: 'orbit', icon: '⟳', label: 'ORBIT' },
  { id: 'shake', icon: '〜', label: 'SHAKE' },
  { id: 'crane', icon: '↗', label: 'CRANE' },
  { id: 'roll', icon: '↺', label: 'ROLL' },
]

const STYLE_PRESETS = ['Cinematic', 'Realistic', 'Hyper Real', 'Anime', '3D Render', 'Cartoon', 'Sci-Fi', 'Fantasy']

const DURATIONS = [5, 10, 15, 20, 30]
const RESOLUTIONS = ['720p', '1080p', '4K']

const ANIM_PRESETS = [
  { id: 'walk', icon: '🚶', label: 'Walk' },
  { id: 'dance', icon: '💃', label: 'Dance' },
  { id: 'run', icon: '🏃', label: 'Run' },
  { id: 'talk', icon: '🗣', label: 'Talk' },
  { id: 'fly', icon: '✈', label: 'Fly' },
  { id: 'action', icon: '⚔', label: 'Action' },
  { id: 'romantic', icon: '💕', label: 'Romantic' },
  { id: 'horror', icon: '😱', label: 'Horror' },
  { id: 'explode', icon: '💥', label: 'Explode' },
]

const MODES = [
  { id: 'image-to-video', icon: '🖼', label: 'Image→Video', sub: 'Animate photo' },
  { id: 'video-to-video', icon: '🎬', label: 'Vid→Video', sub: 'Transform clip' },
  { id: 'multi-ref', icon: '👥', label: 'Multi-Ref', sub: 'Char. consist.' },
  { id: 'depth-map', icon: '🗺', label: 'Depth Map', sub: 'Pose guided' },
]

function Section({ title, children }) {
  return (
    <div style={{ padding: '18px 16px', borderBottom: '1px solid var(--border)' }}>
      <div style={{ fontSize: 10, fontFamily: 'DM Mono, monospace', color: 'var(--text3)', letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: 12 }}>
        {title}
      </div>
      {children}
    </div>
  )
}

function SliderControl({ label, value, onChange, min = 0, max = 100, step = 1 }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
        <span style={{ fontSize: 12, color: 'var(--text2)', fontWeight: 500 }}>{label}</span>
        <span style={{
          fontSize: 12, fontFamily: 'DM Mono, monospace', color: 'var(--accent)',
          background: 'rgba(232,197,71,0.1)', padding: '1px 7px', borderRadius: 4
        }}>{value}</span>
      </div>
      <input
        type="range" min={min} max={max} step={step} value={value}
        onChange={e => onChange(Number(e.target.value))}
      />
    </div>
  )
}

export default function LeftSidebar() {
  const store = useGenerationStore()

  const onDrop = useCallback((files) => {
    const file = files[0]
    if (!file) return
    const isVideo = file.type.startsWith('video/')
    const isImage = file.type.startsWith('image/')
    if (!isVideo && !isImage) {
      toast.error('Please upload an image or video file')
      return
    }
    store.setInputFile(file, isVideo ? 'video' : 'image')
    toast.success(`${file.name} loaded`)
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop, accept: { 'image/*': [], 'video/*': [] }, maxFiles: 1
  })

  return (
    <div style={{
      width: 280, flexShrink: 0, borderRight: '1px solid var(--border)',
      background: 'var(--bg)', display: 'flex', flexDirection: 'column',
      overflowY: 'auto', height: 'calc(100vh - 60px)', position: 'sticky', top: 60
    }}>
      {/* Upload */}
      <Section title="Input Source">
        <div
          {...getRootProps()}
          style={{
            border: `1.5px dashed ${isDragActive ? 'var(--accent)' : store.inputFile ? 'var(--green)' : 'var(--border2)'}`,
            borderRadius: 12, padding: '20px 16px', textAlign: 'center', cursor: 'pointer',
            background: isDragActive ? 'rgba(232,197,71,0.05)' : store.inputFile ? 'rgba(46,213,115,0.04)' : 'var(--bg2)',
            transition: 'all 0.3s'
          }}
        >
          <input {...getInputProps()} />
          <div style={{
            width: 36, height: 36, background: store.inputFile ? 'var(--green)' : 'var(--bg3)',
            border: store.inputFile ? 'none' : '1px solid var(--border2)',
            borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 10px'
          }}>
            {store.inputFile
              ? <span style={{ fontSize: 16 }}>✓</span>
              : <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text2)" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"/></svg>
            }
          </div>
          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 4, color: store.inputFile ? 'var(--green)' : 'var(--text)' }}>
            {store.inputFile ? store.inputFile.name : isDragActive ? 'Drop it!' : 'Drop your media here'}
          </div>
          <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: store.inputFile ? 0 : 8 }}>
            {store.inputFile ? `${store.inputType} · ${(store.inputFile.size / 1024 / 1024).toFixed(1)}MB` : 'or click to browse'}
          </div>
          {!store.inputFile && (
            <div style={{ display: 'flex', gap: 4, justifyContent: 'center', flexWrap: 'wrap' }}>
              {['JPG', 'PNG', 'MP4', 'MOV', 'WEBM'].map(f => (
                <span key={f} style={{ fontSize: 10, fontFamily: 'DM Mono, monospace', background: 'var(--bg3)', border: '1px solid var(--border)', padding: '2px 6px', borderRadius: 4, color: 'var(--text3)' }}>{f}</span>
              ))}
            </div>
          )}
        </div>
      </Section>

      {/* Mode */}
      <Section title="Generation Mode">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
          {MODES.map(m => (
            <button
              key={m.id}
              onClick={() => store.setMode(m.id)}
              style={{
                padding: '10px 8px', border: `1px solid ${store.mode === m.id ? 'var(--accent)' : 'var(--border)'}`,
                borderRadius: 8, background: store.mode === m.id ? 'rgba(232,197,71,0.08)' : 'var(--bg2)',
                cursor: 'pointer', textAlign: 'center', transition: 'all 0.2s', fontFamily: 'Syne, sans-serif'
              }}
            >
              <div style={{ fontSize: 18, marginBottom: 4 }}>{m.icon}</div>
              <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text)' }}>{m.label}</div>
              <div style={{ fontSize: 10, color: 'var(--text3)', marginTop: 2 }}>{m.sub}</div>
            </button>
          ))}
        </div>
      </Section>

      {/* Camera */}
      <Section title="Camera Motion">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 5 }}>
          {CAMERA_MOTIONS.map(c => (
            <button
              key={c.id}
              onClick={() => store.toggleCameraMotion(c.id)}
              style={{
                aspectRatio: '1', border: `1px solid ${store.cameraMotions.includes(c.id) ? 'var(--accent3)' : 'var(--border)'}`,
                borderRadius: 8, background: store.cameraMotions.includes(c.id) ? 'rgba(124,90,245,0.12)' : 'var(--bg2)',
                cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center',
                justifyContent: 'center', gap: 3, transition: 'all 0.2s', fontFamily: 'Syne, sans-serif'
              }}
            >
              <span style={{ fontSize: 14 }}>{c.icon}</span>
              <span style={{ fontSize: 9, color: 'var(--text3)', fontWeight: 600, letterSpacing: '0.5px' }}>{c.label}</span>
            </button>
          ))}
        </div>
      </Section>

      {/* Motion Controls */}
      <Section title="Motion Controls">
        <SliderControl label="Motion Intensity" value={store.motionIntensity} onChange={store.setMotionIntensity} />
        <SliderControl label="Creativity" value={store.creativity} onChange={store.setCreativity} />
        <SliderControl label="Consistency" value={store.consistency} onChange={store.setConsistency} />
        <SliderControl label="CFG Scale" value={store.cfgScale} onChange={v => store.setCfgScale(parseFloat((v / 10).toFixed(1)))} min={10} max={200} step={5} />
      </Section>

      {/* Style Presets */}
      <Section title="Style Preset">
        <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 4, scrollbarWidth: 'none' }}>
          {STYLE_PRESETS.map(s => (
            <button
              key={s}
              onClick={() => store.setStylePreset(s.toLowerCase().replace(' ', '-'))}
              style={{
                flexShrink: 0, padding: '6px 12px', border: `1px solid ${store.stylePreset === s.toLowerCase().replace(' ', '-') ? 'var(--accent3)' : 'var(--border)'}`,
                borderRadius: 99, fontSize: 11, fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap',
                background: store.stylePreset === s.toLowerCase().replace(' ', '-') ? 'var(--accent3)' : 'var(--bg2)',
                color: store.stylePreset === s.toLowerCase().replace(' ', '-') ? '#fff' : 'var(--text2)',
                fontFamily: 'Syne, sans-serif', transition: 'all 0.2s'
              }}
            >{s}</button>
          ))}
        </div>
      </Section>

      {/* Duration & Quality */}
      <Section title="Duration & Quality">
        <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginBottom: 10 }}>
          {DURATIONS.map(d => (
            <button
              key={d}
              onClick={() => store.setDuration(d)}
              style={{
                padding: '5px 11px', border: `1px solid ${store.duration === d ? 'var(--accent2)' : 'var(--border)'}`,
                borderRadius: 6, fontSize: 11, fontFamily: 'DM Mono, monospace', cursor: 'pointer',
                background: store.duration === d ? 'var(--accent2)' : 'var(--bg2)',
                color: store.duration === d ? '#fff' : 'var(--text2)', fontWeight: store.duration === d ? 600 : 400,
                transition: 'all 0.2s'
              }}
            >{d}s</button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 5 }}>
          {RESOLUTIONS.map(r => (
            <button
              key={r}
              onClick={() => store.setResolution(r)}
              style={{
                padding: '4px 10px', border: `1px solid ${store.resolution === r ? 'var(--accent)' : 'var(--border)'}`,
                borderRadius: 5, fontSize: 10, fontFamily: 'DM Mono, monospace', cursor: 'pointer',
                background: store.resolution === r ? 'var(--accent)' : 'transparent',
                color: store.resolution === r ? 'var(--bg)' : 'var(--text3)',
                fontWeight: store.resolution === r ? 700 : 400, transition: 'all 0.2s'
              }}
            >{r}</button>
          ))}
        </div>
      </Section>

      {/* Animation Presets */}
      <Section title="Animation Preset">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 5 }}>
          {ANIM_PRESETS.map(a => (
            <button
              key={a.id}
              onClick={() => store.setAnimationPreset(a.id)}
              style={{
                padding: '8px 4px', border: `1px solid ${store.animationPreset === a.id ? 'var(--accent2)' : 'var(--border)'}`,
                borderRadius: 7, background: store.animationPreset === a.id ? 'rgba(255,107,53,0.1)' : 'var(--bg2)',
                cursor: 'pointer', textAlign: 'center', transition: 'all 0.2s', fontFamily: 'Syne, sans-serif'
              }}
            >
              <div style={{ fontSize: 15, marginBottom: 3 }}>{a.icon}</div>
              <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--text2)' }}>{a.label}</div>
            </button>
          ))}
        </div>
      </Section>
    </div>
  )
}
