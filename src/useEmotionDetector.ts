import { useCallback, useEffect, useRef, useState } from 'react'
import * as faceapi from '@vladmandic/face-api'
import { topEmotion, type EmotionKey } from './emotions'

export type DetectionState = {
  ready: boolean
  streaming: boolean
  error: string | null
  faceFound: boolean
  mood: EmotionKey | null
  confidence: number
  scores: Partial<Record<EmotionKey, number>>
}

const INITIAL: DetectionState = {
  ready: false,
  streaming: false,
  error: null,
  faceFound: false,
  mood: null,
  confidence: 0,
  scores: {},
}

export function useEmotionDetector() {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const rafRef = useRef<number | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const [state, setState] = useState<DetectionState>(INITIAL)

  const stopLoop = useCallback(() => {
    if (rafRef.current != null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
  }, [])

  const stopCamera = useCallback(() => {
    stopLoop()
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
    if (videoRef.current) videoRef.current.srcObject = null
    setState((s) => ({
      ...s,
      streaming: false,
      faceFound: false,
      mood: null,
      confidence: 0,
      scores: {},
    }))
  }, [stopLoop])

  useEffect(() => {
    let cancelled = false

    async function loadModels() {
      try {
        const modelUrl = `${import.meta.env.BASE_URL}models`
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(modelUrl),
          faceapi.nets.faceLandmark68TinyNet.loadFromUri(modelUrl),
          faceapi.nets.faceExpressionNet.loadFromUri(modelUrl),
        ])
        if (!cancelled) setState((s) => ({ ...s, ready: true, error: null }))
      } catch (err) {
        if (!cancelled) {
          setState((s) => ({
            ...s,
            ready: false,
            error: err instanceof Error ? err.message : 'Failed to load AI models',
          }))
        }
      }
    }

    void loadModels()
    return () => {
      cancelled = true
      stopCamera()
    }
  }, [stopCamera])

  const drawOverlay = useCallback(
    (
      detections: faceapi.WithFaceExpressions<
        faceapi.WithFaceLandmarks<{ detection: faceapi.FaceDetection }, faceapi.FaceLandmarks68>
      >[],
    ) => {
      const video = videoRef.current
      const canvas = canvasRef.current
      if (!video || !canvas) return

      const displaySize = { width: video.clientWidth, height: video.clientHeight }
      faceapi.matchDimensions(canvas, displaySize)
      const resized = faceapi.resizeResults(detections, displaySize)
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      for (const det of resized) {
        const { x, y, width, height } = det.detection.box
        const { key, score } = topEmotion(det.expressions as Partial<Record<EmotionKey, number>>)
        const color = key === 'happy' ? '#3ecfbf' : key === 'angry' ? '#ff6b6b' : '#ff8f6b'

        ctx.strokeStyle = color
        ctx.lineWidth = 3
        ctx.strokeRect(x, y, width, height)

        const label = `${key} ${Math.round(score * 100)}%`
        ctx.font = '600 14px Outfit, system-ui, sans-serif'
        const padX = 10
        const padY = 6
        const textW = ctx.measureText(label).width
        const boxH = 26
        const boxY = Math.max(8, y - boxH - 6)
        ctx.fillStyle = 'rgba(11, 18, 32, 0.88)'
        ctx.beginPath()
        ctx.roundRect(x, boxY, textW + padX * 2, boxH, 8)
        ctx.fill()
        ctx.fillStyle = color
        ctx.fillText(label, x + padX, boxY + padY + 12)
      }
    },
    [],
  )

  const detectLoop = useCallback(async () => {
    const video = videoRef.current
    if (!video || video.readyState < 2) {
      rafRef.current = requestAnimationFrame(() => void detectLoop())
      return
    }

    try {
      const detections = await faceapi
        .detectAllFaces(
          video,
          new faceapi.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.4 }),
        )
        .withFaceLandmarks(true)
        .withFaceExpressions()

      drawOverlay(detections)

      if (detections.length === 0) {
        setState((s) => ({
          ...s,
          faceFound: false,
          mood: null,
          confidence: 0,
          scores: {},
        }))
      } else {
        const expressions = detections[0].expressions as unknown as Partial<
          Record<EmotionKey, number>
        >
        const { key, score } = topEmotion(expressions)
        setState((s) => ({
          ...s,
          faceFound: true,
          mood: key,
          confidence: score,
          scores: {
            neutral: expressions.neutral ?? 0,
            happy: expressions.happy ?? 0,
            sad: expressions.sad ?? 0,
            angry: expressions.angry ?? 0,
            fearful: expressions.fearful ?? 0,
            disgusted: expressions.disgusted ?? 0,
            surprised: expressions.surprised ?? 0,
          },
        }))
      }
    } catch {
      // Keep loop alive through transient inference errors
    }

    rafRef.current = requestAnimationFrame(() => void detectLoop())
  }, [drawOverlay])

  const startCamera = useCallback(async () => {
    if (!state.ready) return
    setState((s) => ({ ...s, error: null }))

    try {
      stopLoop()
      streamRef.current?.getTracks().forEach((t) => t.stop())

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          facingMode: 'user',
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
      })

      streamRef.current = stream
      const video = videoRef.current
      if (!video) throw new Error('Video element missing')

      video.srcObject = stream
      await video.play()
      setState((s) => ({ ...s, streaming: true }))
      rafRef.current = requestAnimationFrame(() => void detectLoop())
    } catch (err) {
      const message =
        err instanceof DOMException && err.name === 'NotAllowedError'
          ? 'Camera permission denied. Allow camera access in Safari settings, then try again.'
          : err instanceof Error
            ? err.message
            : 'Could not open the camera'
      setState((s) => ({ ...s, streaming: false, error: message }))
    }
  }, [detectLoop, state.ready, stopLoop])

  return {
    videoRef,
    canvasRef,
    state,
    startCamera,
    stopCamera,
  }
}
