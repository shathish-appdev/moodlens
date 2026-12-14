# MoodLens

Live facial emotion recognition for iPhone. Uses your camera and on-device AI to estimate mood in real time — nothing is uploaded.

## Emotions detected

Happy · Sad · Angry · Fearful · Disgusted · Surprised · Neutral

## Local development

```bash
npm install
npm run dev
```

Open the local URL on your iPhone (same Wi‑Fi) over HTTPS or `localhost` for camera access. Safari requires a secure context for `getUserMedia`.

## Deploy

```bash
npm run build
npx vercel --prod
```

## Add to iPhone Home Screen

1. Open the deployed URL in Safari
2. Tap Share → **Add to Home Screen**
3. Launch MoodLens like a native app
