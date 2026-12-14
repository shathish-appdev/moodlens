# MoodLens

Live facial emotion recognition for iPhone. Uses your camera and on-device AI to estimate mood in real time — nothing is uploaded.

**Live app:** https://shathish-appdev.github.io/moodlens/

## Emotions detected

Happy · Sad · Angry · Fearful · Disgusted · Surprised · Neutral

## Use on iPhone

1. Open the live URL in **Safari**
2. Tap **Start camera** and allow camera access
3. Point at a face — MoodLens shows the mood + confidence meters
4. Optional: Share → **Add to Home Screen** for an app-like icon

## Local development

```bash
npm install
npm run dev
```

Safari needs a secure context (`https` or `localhost`) for the camera.

## Redeploy

```bash
GITHUB_PAGES=true npm run build
npx gh-pages -d dist
```
