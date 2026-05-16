import { useCallback } from 'react'
import { useGenerationStore } from '../store/generationStore'
import { generationApi, uploadApi } from '../utils/api'
import { useSocket } from './useSocket'
import toast from 'react-hot-toast'

/**
 * useGenerate — high-level hook that handles the full generation lifecycle:
 * 1. Upload input file to backend
 * 2. POST generation job
 * 3. Subscribe to WebSocket for live progress
 * 4. Update store on completion / error
 */
export function useGenerate() {
  const store = useGenerationStore()
  const { subscribeToJob } = useSocket()

  const generate = useCallback(async () => {
    if (!store.inputFile) {
      toast.error('Please upload an image or video first')
      return
    }

    store.startGeneration()

    try {
      // Step 1: upload the input file
      let inputUrl = null
      try {
        const { data: uploadData } = await uploadApi.media(
          store.inputFile,
          (pct) => store.updateProgress(Math.round(pct * 0.1), 'Uploading file...')
        )
        inputUrl = uploadData.url
      } catch (uploadErr) {
        // If backend unavailable, use object URL for demo
        inputUrl = URL.createObjectURL(store.inputFile)
        console.warn('Upload failed, using local object URL (demo mode)')
      }

      // Step 2: submit generation job
      const jobParams = {
        model: 'cinemotion-v3',
        mode: store.mode,
        input_url: inputUrl,
        prompt: store.positivePrompt,
        negative_prompt: store.negativePrompt,
        duration: store.duration,
        fps: store.fps,
        resolution: store.resolution,
        style: store.stylePreset,
        animation_preset: store.animationPreset,
        camera_motions: store.cameraMotions,
        motion_intensity: store.motionIntensity / 100,
        ai_controls: {
          creativity: store.creativity / 100,
          consistency: store.consistency / 100,
          cfg_scale: store.cfgScale,
          seed: store.seed,
          physics_realism: store.physicsRealism / 100,
          temporal_coherence: store.temporalCoherence / 100,
          motion_blur: store.motionBlur / 100,
        },
        pipeline: {
          face_lock: store.faceLock,
          motion_smoothing: store.motionSmoothing,
          frame_stabilization: store.frameStabilization,
          depth_aware_motion: store.depthAwareMotion,
          speed_ramping: store.speedRamping,
          ai_upscaling: store.aiUpscaling,
        },
      }

      let jobId
      try {
        const { data: jobData } = await generationApi.start(jobParams)
        jobId = jobData.job_id
        toast(`Job queued — position #${jobData.queue_position}`, { icon: '⚡' })

        // Step 3: subscribe to live updates
        subscribeToJob(jobId)

        // Step 4: poll as fallback (in case WebSocket drops)
        _pollJobStatus(jobId, store)
      } catch (apiErr) {
        // Backend unavailable — run client-side simulation
        console.warn('Backend unavailable, running demo simulation')
        jobId = `demo_${Date.now()}`
        _simulateLocalProgress(store)
      }
    } catch (err) {
      store.setError(err.message || 'Unknown error')
      toast.error('Generation failed: ' + (err.message || 'Unknown error'))
    }
  }, [store, subscribeToJob])

  return { generate, isGenerating: store.isGenerating }
}

// Polling fallback — checks status every 3s until complete
async function _pollJobStatus(jobId, store) {
  let attempts = 0
  const maxAttempts = 200 // 10 min max

  const interval = setInterval(async () => {
    attempts++
    if (attempts > maxAttempts) {
      clearInterval(interval)
      store.setError('Job timed out')
      return
    }

    try {
      const { data } = await generationApi.status(jobId)
      if (data.status === 'completed') {
        clearInterval(interval)
        store.finishGeneration(data.output_url, jobId)
      } else if (data.status === 'failed') {
        clearInterval(interval)
        store.setError(data.error || 'Generation failed')
      } else if (data.status === 'cancelled') {
        clearInterval(interval)
        store.resetGeneration()
      }
    } catch {
      // Ignore poll errors — WebSocket will handle it
    }
  }, 3000)
}

// Demo simulation when backend is unavailable
function _simulateLocalProgress(store) {
  const stages = [
    'Initializing pipeline',
    'Running optical flow',
    'Frame interpolation',
    'Temporal diffusion',
    'Face preservation',
    'AI segmentation',
    'Upscaling output',
    'Encoding video',
    'Finalizing',
  ]
  let progress = 0
  let stageIdx = 0

  const interval = setInterval(() => {
    progress += Math.random() * 3.5 + 1
    const capped = Math.min(progress, 100)
    stageIdx = Math.min(
      Math.floor((capped / 100) * stages.length),
      stages.length - 1
    )
    store.updateProgress(Math.floor(capped), stages[stageIdx])

    if (capped >= 100) {
      clearInterval(interval)
      store.finishGeneration('demo://generated-video.mp4', `demo_${Date.now()}`)
      toast.success('🎬 Video generated! (Demo mode)')
    }
  }, 150)
}
