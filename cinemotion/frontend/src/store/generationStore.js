import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useGenerationStore = create(persist((set, get) => ({
  // Input
  inputFile: null,
  inputType: null, // 'image' | 'video'
  referenceFiles: [],
  depthMap: null,
  mask: null,
  poseRef: null,

  // Mode
  mode: 'image-to-video', // 'image-to-video' | 'video-to-video' | 'multi-ref' | 'depth-map'

  // Camera
  cameraMotions: ['tilt', 'orbit'],
  motionIntensity: 65,

  // Style
  stylePreset: 'realistic',
  animationPreset: 'walk',

  // Prompts
  positivePrompt: '',
  negativePrompt: 'blur, artifacts, watermark, overexposed, low quality, pixelated',
  systemPrompt: 'Preserve facial features exactly. Maintain temporal consistency.',

  // AI Controls
  creativity: 45,
  consistency: 80,
  cfgScale: 7.5,
  physicsRealism: 72,
  temporalCoherence: 88,
  motionBlur: 35,
  seed: 4827391,

  // Output
  duration: 10,
  fps: 24,
  resolution: '1080p',

  // Pipeline options
  faceLock: true,
  motionSmoothing: true,
  frameStabilization: false,
  depthAwareMotion: true,
  speedRamping: false,
  aiUpscaling: true,

  // Generation state
  isGenerating: false,
  progress: 0,
  progressStage: '',
  currentJobId: null,
  generatedVideoUrl: null,
  error: null,

  // History
  history: [],

  // Actions
  setInputFile: (file, type) => set({ inputFile: file, inputType: type }),
  setMode: (mode) => set({ mode }),
  toggleCameraMotion: (motion) => set((s) => ({
    cameraMotions: s.cameraMotions.includes(motion)
      ? s.cameraMotions.filter(m => m !== motion)
      : [...s.cameraMotions, motion]
  })),
  setMotionIntensity: (v) => set({ motionIntensity: v }),
  setStylePreset: (s) => set({ stylePreset: s }),
  setAnimationPreset: (a) => set({ animationPreset: a }),
  setPositivePrompt: (p) => set({ positivePrompt: p }),
  setNegativePrompt: (p) => set({ negativePrompt: p }),
  setCreativity: (v) => set({ creativity: v }),
  setConsistency: (v) => set({ consistency: v }),
  setCfgScale: (v) => set({ cfgScale: v }),
  setPhysicsRealism: (v) => set({ physicsRealism: v }),
  setTemporalCoherence: (v) => set({ temporalCoherence: v }),
  setMotionBlur: (v) => set({ motionBlur: v }),
  setSeed: (s) => set({ seed: s }),
  randomizeSeed: () => set({ seed: Math.floor(Math.random() * 9999999) }),
  setDuration: (d) => set({ duration: d }),
  setFps: (f) => set({ fps: f }),
  setResolution: (r) => set({ resolution: r }),
  toggleOption: (key) => set((s) => ({ [key]: !s[key] })),

  startGeneration: () => set({ isGenerating: true, progress: 0, progressStage: 'Initializing...', error: null }),
  updateProgress: (progress, stage) => set({ progress, progressStage: stage }),
  finishGeneration: (url, jobId) => set((s) => ({
    isGenerating: false,
    progress: 100,
    generatedVideoUrl: url,
    currentJobId: jobId,
    history: [
      {
        id: jobId,
        url,
        prompt: s.positivePrompt,
        style: s.stylePreset,
        duration: s.duration,
        resolution: s.resolution,
        createdAt: new Date().toISOString()
      },
      ...s.history.slice(0, 49)
    ]
  })),
  setError: (error) => set({ isGenerating: false, error }),
  resetGeneration: () => set({ isGenerating: false, progress: 0, generatedVideoUrl: null, error: null })
}), {
  name: 'cinemotion-store',
  partialize: (s) => ({ history: s.history, stylePreset: s.stylePreset, animationPreset: s.animationPreset })
}))
