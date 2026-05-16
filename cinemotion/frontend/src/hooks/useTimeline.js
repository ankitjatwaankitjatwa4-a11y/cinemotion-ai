import { useState, useRef, useEffect, useCallback } from 'react'
import { useGenerationStore } from '../store/generationStore'

export function useTimeline() {
  const { duration } = useGenerationStore()
  const [playhead, setPlayhead] = useState(0)       // 0–100 percent
  const [playing, setPlaying] = useState(false)
  const [loop, setLoop] = useState(false)
  const [keyframes, setKeyframes] = useState([
    { id: 'kf1', position: 0,   set: true,  label: 'Start' },
    { id: 'kf2', position: 50,  set: true,  label: 'Mid' },
    { id: 'kf3', position: 100, set: false, label: 'End' },
    { id: 'kf4', position: 75,  set: false, label: 'KF 4' },
    { id: 'kf5', position: 25,  set: false, label: 'KF 5' },
  ])

  const rafRef = useRef(null)
  const lastTimeRef = useRef(null)
  const rulerRef = useRef(null)

  // Playback animation
  useEffect(() => {
    if (!playing) {
      cancelAnimationFrame(rafRef.current)
      lastTimeRef.current = null
      return
    }

    const speed = 100 / (duration * 1000) // percent per ms

    const tick = (now) => {
      if (lastTimeRef.current !== null) {
        const delta = now - lastTimeRef.current
        setPlayhead((p) => {
          const next = p + delta * speed
          if (next >= 100) {
            if (loop) return 0
            setPlaying(false)
            return 100
          }
          return next
        })
      }
      lastTimeRef.current = now
      rafRef.current = requestAnimationFrame(tick)
    }

    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [playing, duration, loop])

  const scrub = useCallback((e) => {
    const rect = rulerRef.current?.getBoundingClientRect()
    if (!rect) return
    const clientX = e.touches ? e.touches[0].clientX : e.clientX
    const pct = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100))
    setPlayhead(pct)
  }, [])

  const play = useCallback(() => setPlaying(true), [])
  const pause = useCallback(() => setPlaying(false), [])
  const togglePlay = useCallback(() => setPlaying((p) => !p), [])
  const seekToStart = useCallback(() => { setPlayhead(0); setPlaying(false) }, [])
  const seekToEnd = useCallback(() => { setPlayhead(100); setPlaying(false) }, [])

  const addKeyframe = useCallback((position = null) => {
    const pos = position ?? playhead
    setKeyframes((prev) => [
      ...prev,
      { id: `kf${Date.now()}`, position: pos, set: true, label: `KF ${prev.length + 1}` },
    ])
  }, [playhead])

  const removeKeyframe = useCallback((id) => {
    setKeyframes((prev) => prev.filter((k) => k.id !== id))
  }, [])

  const toggleKeyframe = useCallback((id) => {
    setKeyframes((prev) =>
      prev.map((k) => (k.id === id ? { ...k, set: !k.set } : k))
    )
  }, [])

  // Current time in seconds
  const currentTime = (playhead / 100) * duration

  // Format as M:SS.d
  const timeLabel = (() => {
    const s = currentTime
    const m = Math.floor(s / 60)
    const sec = (s % 60).toFixed(1).padStart(4, '0')
    return `${m}:${sec}`
  })()

  return {
    playhead,
    setPlayhead,
    playing,
    loop,
    setLoop,
    keyframes,
    rulerRef,
    currentTime,
    timeLabel,
    scrub,
    play,
    pause,
    togglePlay,
    seekToStart,
    seekToEnd,
    addKeyframe,
    removeKeyframe,
    toggleKeyframe,
  }
}
