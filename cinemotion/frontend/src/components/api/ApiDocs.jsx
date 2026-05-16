import React, { useState } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'

const ENDPOINTS = [
  { method: 'POST', path: '/v1/generate', desc: 'Submit a new generation job', color: 'var(--green)' },
  { method: 'GET', path: '/v1/status/:jobId', desc: 'Poll job status and progress', color: 'var(--blue)' },
  { method: 'GET', path: '/v1/download/:jobId', desc: 'Download completed video', color: 'var(--blue)' },
  { method: 'POST', path: '/v1/batch', desc: 'Submit multiple jobs at once', color: 'var(--green)' },
  { method: 'GET', path: '/v1/queue', desc: 'View current queue position', color: 'var(--blue)' },
  { method: 'DELETE', path: '/v1/cancel/:jobId', desc: 'Cancel a pending job', color: 'var(--red)' },
  { method: 'GET', path: '/v1/history', desc: 'List past generations', color: 'var(--blue)' },
  { method: 'GET', path: '/v1/credits', desc: 'Check credit balance', color: 'var(--blue)' },
]

const EXAMPLE_REQUEST = `{
  "model": "cinemotion-v3",
  "input_image": "base64://...",
  "prompt": "cinematic dolly shot through misty forest",
  "negative_prompt": "blur, artifacts, watermark",
  "duration": 10,
  "fps": 24,
  "resolution": "1080p",
  "style": "realistic",
  "motion_intensity": 0.65,
  "camera": {
    "type": "orbit",
    "speed": 0.3,
    "intensity": 0.5
  },
  "ai_controls": {
    "creativity": 0.45,
    "consistency": 0.80,
    "cfg_scale": 7.5,
    "seed": 4827391
  },
  "pipeline": {
    "face_lock": true,
    "motion_smoothing": true,
    "ai_upscaling": true,
    "temporal_coherence": 0.88
  }
}`

const EXAMPLE_RESPONSE = `{
  "job_id": "job_a3f8c2d9e1",
  "status": "queued",
  "estimated_time": 45,
  "queue_position": 3,
  "credits_used": 120,
  "webhook_url": null
}`

export default function ApiDocs() {
  const [apiKey] = useState('cm_live_sk_••••••••••••••••7c3f')
  const [revealed, setRevealed] = useState(false)

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ padding: '40px 32px', marginTop: 60, maxWidth: 960, margin: '60px auto 0' }}>
      <h1 style={{ fontSize: 36, fontWeight: 800, letterSpacing: '-1.5px', marginBottom: 8 }}>API Reference</h1>
      <p style={{ color: 'var(--text3)', marginBottom: 40, fontSize: 14 }}>
        Integrate CineMotion AI into your own applications with our REST API
      </p>

      {/* API Key */}
      <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 12, padding: '20px 24px', marginBottom: 28 }}>
        <div style={{ fontSize: 11, fontFamily: 'DM Mono, monospace', color: 'var(--text3)', marginBottom: 12 }}>YOUR API KEY</div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <input
            readOnly
            value={revealed ? 'cm_live_sk_a9b3c7d2e1f4g5h6i7j8k9l0m1n2o3p4q7c3f' : apiKey}
            style={{
              flex: 1, background: 'var(--bg3)', border: '1px solid var(--border)',
              borderRadius: 8, padding: '9px 12px', fontSize: 13, fontFamily: 'DM Mono, monospace',
              color: 'var(--text2)', outline: 'none'
            }}
          />
          <button
            onClick={() => setRevealed(r => !r)}
            style={{ padding: '9px 14px', border: '1px solid var(--border)', borderRadius: 8, background: 'var(--bg3)', color: 'var(--text2)', fontSize: 12, cursor: 'pointer', fontFamily: 'Syne, sans-serif' }}
          >{revealed ? 'Hide' : 'Reveal'}</button>
          <button
            onClick={() => { navigator.clipboard.writeText(apiKey); toast.success('Copied!') }}
            style={{ padding: '9px 14px', border: '1px solid var(--accent)', borderRadius: 8, background: 'rgba(232,197,71,0.1)', color: 'var(--accent)', fontSize: 12, cursor: 'pointer', fontFamily: 'Syne, sans-serif' }}
          >Copy</button>
        </div>
        <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 10 }}>Rate limit: 100 req/min · Tier: Pro · Credits remaining: 4,820</div>
      </div>

      {/* Base URL */}
      <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 12, padding: '16px 20px', marginBottom: 28 }}>
        <div style={{ fontSize: 11, fontFamily: 'DM Mono, monospace', color: 'var(--text3)', marginBottom: 8 }}>BASE URL</div>
        <code style={{ fontSize: 14, fontFamily: 'DM Mono, monospace', color: 'var(--accent)' }}>https://api.cinemotion.ai</code>
      </div>

      {/* Endpoints */}
      <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 16 }}>Endpoints</h2>
      <div style={{ marginBottom: 32 }}>
        {ENDPOINTS.map((ep, i) => (
          <div key={i} style={{
            display: 'flex', alignItems: 'center', gap: 14,
            padding: '12px 16px', borderBottom: '1px solid var(--border)',
            background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)',
            transition: 'background 0.2s'
          }}>
            <span style={{
              fontSize: 11, fontFamily: 'DM Mono, monospace', padding: '3px 8px',
              borderRadius: 4, background: `${ep.color}20`, color: ep.color, fontWeight: 600, minWidth: 52, textAlign: 'center'
            }}>{ep.method}</span>
            <code style={{ fontSize: 13, fontFamily: 'DM Mono, monospace', color: 'var(--text2)', flex: 1 }}>{ep.path}</code>
            <span style={{ fontSize: 12, color: 'var(--text3)' }}>{ep.desc}</span>
          </div>
        ))}
      </div>

      {/* Example */}
      <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 16 }}>Example Request</h2>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 32 }}>
        {[
          { label: 'REQUEST BODY', code: EXAMPLE_REQUEST, color: 'var(--green)' },
          { label: 'RESPONSE', code: EXAMPLE_RESPONSE, color: 'var(--accent)' }
        ].map(block => (
          <div key={block.label} style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 12, overflow: 'hidden' }}>
            <div style={{
              padding: '10px 16px', borderBottom: '1px solid var(--border)',
              display: 'flex', alignItems: 'center', gap: 8
            }}>
              <span style={{ fontSize: 10, fontFamily: 'DM Mono, monospace', color: block.label === 'REQUEST BODY' ? 'var(--green)' : 'var(--accent)', background: block.label === 'REQUEST BODY' ? 'rgba(46,213,115,0.12)' : 'rgba(232,197,71,0.12)', padding: '2px 8px', borderRadius: 4 }}>
                {block.label === 'REQUEST BODY' ? 'POST' : '200 OK'}
              </span>
              <span style={{ fontSize: 11, fontFamily: 'DM Mono, monospace', color: 'var(--text3)' }}>
                {block.label === 'REQUEST BODY' ? '/v1/generate' : block.label}
              </span>
              <button
                onClick={() => { navigator.clipboard.writeText(block.code); toast.success('Copied!') }}
                style={{ marginLeft: 'auto', padding: '2px 8px', border: '1px solid var(--border)', borderRadius: 4, background: 'transparent', color: 'var(--text3)', fontSize: 10, cursor: 'pointer', fontFamily: 'Syne, sans-serif' }}
              >Copy</button>
            </div>
            <pre style={{
              padding: '16px', fontSize: 12, fontFamily: 'DM Mono, monospace',
              color: 'var(--text2)', overflowX: 'auto', lineHeight: 1.7,
              maxHeight: 380, overflowY: 'auto'
            }}>{block.code}</pre>
          </div>
        ))}
      </div>

      {/* SDKs */}
      <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 16 }}>SDKs & Libraries</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 12 }}>
        {[
          { lang: 'JavaScript', icon: '🟨', install: 'npm install cinemotion-sdk' },
          { lang: 'Python', icon: '🐍', install: 'pip install cinemotion' },
          { lang: 'Go', icon: '🔵', install: 'go get cinemotion-go' },
          { lang: 'PHP', icon: '🐘', install: 'composer require cinemotion/sdk' },
        ].map(sdk => (
          <div key={sdk.lang} style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 10, padding: '14px 16px' }}>
            <div style={{ fontSize: 20, marginBottom: 8 }}>{sdk.icon}</div>
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>{sdk.lang}</div>
            <code style={{ fontSize: 11, fontFamily: 'DM Mono, monospace', color: 'var(--text3)' }}>{sdk.install}</code>
          </div>
        ))}
      </div>
    </motion.div>
  )
}
