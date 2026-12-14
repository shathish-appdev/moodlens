import { EMOTION_META, type EmotionKey } from './emotions'
import { useEmotionDetector } from './useEmotionDetector'
import './App.css'

const ORDER: EmotionKey[] = [
  'happy',
  'surprised',
  'neutral',
  'sad',
  'angry',
  'fearful',
  'disgusted',
]

export default function App() {
  const { videoRef, canvasRef, state, startCamera, stopCamera } = useEmotionDetector()
  const meta = state.mood ? EMOTION_META[state.mood] : null

  return (
    <div className="app">
      <div className="atmosphere" aria-hidden="true" />

      <header className="top">
        <p className="brand">MoodLens</p>
        <p className="tagline">Live face mood reading on your iPhone</p>
      </header>

      <main className="stage">
        <div className={`viewport ${state.streaming ? 'live' : ''}`}>
          <video ref={videoRef} className="camera" playsInline muted autoPlay />
          <canvas ref={canvasRef} className="overlay" />

          {!state.streaming && (
            <div className="idle">
              <h1>Point your camera. Read the mood.</h1>
              <p>
                On-device AI detects a face and estimates emotion in real time — nothing is
                uploaded.
              </p>
              <button
                type="button"
                className="cta"
                onClick={() => void startCamera()}
                disabled={!state.ready}
              >
                {state.ready ? 'Start camera' : 'Loading models…'}
              </button>
              {state.error && <p className="error">{state.error}</p>}
            </div>
          )}

          {state.streaming && !state.faceFound && (
            <div className="scan-hint">Looking for a face…</div>
          )}
        </div>

        {state.streaming && (
          <section className="readout" aria-live="polite">
            <div className="mood-card">
              <p className="mood-kicker">Current mood</p>
              <h2 style={{ color: meta?.color ?? '#94a3b8' }}>
                {meta?.label ?? '—'}
              </h2>
              <p className="mood-hint">
                {meta
                  ? `${meta.hint} · ${Math.round(state.confidence * 100)}% confidence`
                  : 'Center a face in the frame'}
              </p>
            </div>

            <ul className="meters">
              {ORDER.map((key) => {
                const value = state.scores[key] ?? 0
                const active = state.mood === key
                return (
                  <li key={key} className={active ? 'active' : ''}>
                    <div className="meter-label">
                      <span>{EMOTION_META[key].label}</span>
                      <span>{Math.round(value * 100)}%</span>
                    </div>
                    <div className="meter-track">
                      <div
                        className="meter-fill"
                        style={{
                          width: `${Math.round(value * 100)}%`,
                          background: EMOTION_META[key].color,
                        }}
                      />
                    </div>
                  </li>
                )
              })}
            </ul>

            <button type="button" className="ghost" onClick={stopCamera}>
              Stop camera
            </button>
          </section>
        )}
      </main>

      <footer className="foot">
        <p>
          Add to Home Screen in Safari for an app-like experience. Works best with good lighting.
        </p>
      </footer>
    </div>
  )
}
