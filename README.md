# KONGU SAARAL FM — Fullscreen Web Player (Version 2)

A one-screen, responsive player for `listen.kongusaaralfm.com`. The layout is designed to fit the browser viewport without page scrolling. The mobile layout uses a shorter vinyl stage to reduce the large empty gap between the record and the live song information.

## Run locally

1. Extract this ZIP and open the project folder in VS Code.
2. Open a terminal in that folder.
3. Run:

```bash
npm install
npm run dev
```

4. Open the local URL Vite prints (normally `http://localhost:5173/`).
5. Press the central Play button to test the live stream.

For a production build:

```bash
npm run build
npm run preview
```

## Station settings

Open `src/config.js`. The existing KONGU SAARAL FM stream URL and AzuraCast now-playing endpoint are already configured.

The player polls AzuraCast metadata every 20 seconds. If the API does not permit browser access (CORS), the audio stream can still work; the player displays a fallback station title. Do not change the stream URL if audio works.

## Deployment

Deploy this as a separate Cloudflare Worker/site project. Do not replace or modify your existing main website Worker. After deploying and testing the Worker URL, attach the custom domain `listen.kongusaaralfm.com` in Cloudflare Worker settings.

## Notes

- The page uses `100svh`/`100vh` and hides overflow to keep the player within one viewport.
- Browser audio autoplay is intentionally not attempted; the listeners must press Play.
- The rotating record and visualizer animate when the stream is playing.
