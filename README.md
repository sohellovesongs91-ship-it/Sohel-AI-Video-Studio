# Sohel AI Video Studio

Mobile-friendly starter project for a photo slideshow video maker.

## Included
- Responsive Hindi user interface
- Multiple photo upload and preview
- Optional background audio
- Text overlay/caption
- Browser-side WebM export using MediaRecorder (browser support varies)
- Basic local demo export counter
- Local-only demo admin page
- Starter PostgreSQL/Supabase schema

## Run
1. Download and extract this ZIP.
2. Open `index.html` in a modern browser, or publish the folder using GitHub Pages.
3. Use Chrome on Android. Select photos, optionally select an audio file, add text, then export.

## Important limitations
This is a working starter/demo, **not** a full AI video generation service.
- Text-to-video and image-to-video AI model inference are not implemented.
- Automatic speech recognition captions, AI voice generation, and sound-effect generation are not implemented.
- The current export is a photo slideshow rendered in the browser and saved as WebM. Mobile browser memory and MediaRecorder support can limit export length/quality.
- The 3-export counter and admin settings are stored in browser localStorage. They are not secure, can be reset, and are not real account-based credits.
- No real premium payment or subscription is connected.
- The admin page is not protected by authentication. Do not deploy it as a real admin console.

## What is required for production
1. A backend with authenticated user sessions and server-side authorization.
2. A database with row-level security and server-controlled credit deductions.
3. A video-generation model running on a suitable GPU server, or a legitimately available hosted inference service. Free GPU availability is limited and cannot be guaranteed.
4. A queue/worker for long-running video jobs, file storage, moderation, and failure handling.
5. Speech-to-text, text-to-speech, and properly licensed music/effects providers.
6. A payment gateway and verified server-side payment webhooks for premium plans.

Never put private API keys, database service-role keys, or payment secrets in `config.js`, HTML, or browser JavaScript.
