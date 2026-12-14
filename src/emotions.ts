export type EmotionKey =
  | 'neutral'
  | 'happy'
  | 'sad'
  | 'angry'
  | 'fearful'
  | 'disgusted'
  | 'surprised'

export const EMOTION_META: Record<
  EmotionKey,
  { label: string; color: string; hint: string }
> = {
  happy: { label: 'Happy', color: '#3ecfbf', hint: 'Warm smile energy' },
  sad: { label: 'Sad', color: '#6ea8ff', hint: 'Soft, downcast mood' },
  angry: { label: 'Angry', color: '#ff6b6b', hint: 'Tension in the face' },
  fearful: { label: 'Fearful', color: '#c084fc', hint: 'Alert or uneasy' },
  disgusted: { label: 'Disgusted', color: '#a3e635', hint: 'Aversion signal' },
  surprised: { label: 'Surprised', color: '#ffb020', hint: 'Wide-eyed reaction' },
  neutral: { label: 'Neutral', color: '#94a3b8', hint: 'Calm baseline' },
}

export function topEmotion(
  expressions: Partial<Record<EmotionKey, number>>,
): { key: EmotionKey; score: number } {
  let best: EmotionKey = 'neutral'
  let bestScore = -1

  for (const [key, score] of Object.entries(expressions) as [EmotionKey, number][]) {
    if (typeof score === 'number' && score > bestScore) {
      best = key
      bestScore = score
    }
  }

  return { key: best, score: Math.max(0, bestScore) }
}
