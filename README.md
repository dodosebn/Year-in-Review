# 2026 In Review

A mobile-first, full-screen story built with TanStack Start and React. Tap or swipe to navigate, or use the on-screen controls and arrow keys.

## Run locally

Use Node.js 22.12 or newer.

```sh
npm ci
npm run dev
```

Run `npm run build` to generate the prerendered homepage in `dist/client`.

The convocation portrait is in `src/assets/convocation.jpg`. Story scenes are in `src/scenes.ts`, with chapter copy in `src/story.ts`.

Mobile scenes play automatically unless the visitor has reduced motion enabled. Pause or resume from the player controls or by tapping a photo. A scene without a photo uses the text layout. To add a personal photo, place a JPG, PNG, WebP or AVIF in `src/assets` named after the scene ID in `src/scenes.ts`, such as `beach.jpg`, then rebuild. The Academic Excellence chapter uses only the dedicated `convocation` image.
