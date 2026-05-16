import { useState, useCallback } from 'react'
import { useGenerationStore } from '../store/generationStore'
import { uploadApi } from '../utils/api'
import toast from 'react-hot-toast'

const ACCEPTED_TYPES = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/webp': ['.webp'],
  'video/mp4': ['.mp4'],
  'video/quicktime': ['.mov'],
  'video/webm': ['.webm'],
}

const MAX_IMAGE_SIZE = 50 * 1024 * 1024   // 50 MB
const MAX_VIDEO_SIZE = 500 * 1024 * 1024  // 500 MB
const MAX_VIDEO_DURATION = 30             // seconds

export function useUpload() {
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const store = useGenerationStore()

  const validateFile = useCallback((file) => {
    const isImage = file.type.startsWith('image/')
    const isVideo = file.type.startsWith('video/')

    if (!isImage && !isVideo) {
      return `Unsupported file type: ${file.type}`
    }
    if (isImage && file.size > MAX_IMAGE_SIZE) {
      return `Image too large (max ${MAX_IMAGE_SIZE / 1024 / 1024}MB)`
    }
    if (isVideo && file.size > MAX_VIDEO_SIZE) {
      return `Video too large (max ${MAX_VIDEO_SIZE / 1024 / 1024}MB)`
    }
    return null
  }, [])

  const checkVideoDuration = useCallback((file) =>
    new Promise((resolve) => {
      const video = document.createElement('video')
      video.preload = 'metadata'
      video.onloadedmetadata = () => {
        URL.revokeObjectURL(video.src)
        resolve(video.duration)
      }
      video.onerror = () => resolve(null)
      video.src = URL.createObjectURL(file)
    }), [])

  const upload = useCallback(async (file) => {
    // Validate
    const validationError = validateFile(file)
    if (validationError) {
      toast.error(validationError)
      return false
    }

    // Check video duration
    if (file.type.startsWith('video/')) {
      const duration = await checkVideoDuration(file)
      if (duration && duration > MAX_VIDEO_DURATION) {
        toast.error(`Video too long — max ${MAX_VIDEO_DURATION}s, yours is ${Math.round(duration)}s`)
        return false
      }
    }

    // Set local state immediately for preview
    const type = file.type.startsWith('video/') ? 'video' : 'image'
    store.setInputFile(file, type)

    // Try to upload to backend
    setUploading(true)
    setUploadProgress(0)

    try {
      const { data } = await uploadApi.media(file, setUploadProgress)
      toast.success(`${file.name} uploaded successfully`)
      setUploading(false)
      return data
    } catch (err) {
      // Allow demo mode without backend
      console.warn('Upload API unavailable, using local file (demo mode)')
      toast(`${file.name} loaded (demo mode)`, { icon: '📁' })
      setUploading(false)
      return { url: URL.createObjectURL(file), type }
    }
  }, [store, validateFile, checkVideoDuration])

  const uploadMultiple = useCallback(async (files) => {
    if (files.length > 5) {
      toast.error('Maximum 5 reference images')
      return []
    }
    try {
      const { data } = await uploadApi.multi(Array.from(files))
      toast.success(`${data.count} files uploaded`)
      return data.files
    } catch {
      toast(`${files.length} files loaded (demo mode)`, { icon: '📁' })
      return Array.from(files).map((f) => ({
        url: URL.createObjectURL(f),
        type: 'image',
        filename: f.name,
      }))
    }
  }, [])

  return {
    upload,
    uploadMultiple,
    uploading,
    uploadProgress,
    acceptedTypes: ACCEPTED_TYPES,
  }
}
