# Selfie to avatar

Take a selfie, get the closest matching avatar, then change anything you like. Everything runs in the browser: the photo is never uploaded or saved.

**Live demo:** https://afkayy-arc.github.io/selfie-to-avatar/

![Sample avatars](docs/avatars.png)

## How it works

1. [MediaPipe Face Landmarker](https://developers.google.com/edge/mediapipe/solutions/vision/face_landmarker/web_js) finds 478 points on the face, and MediaPipe's hair segmenter finds the hair.
2. `match.js` turns them into measurements and picks the closest option in each group.
3. `avatar.js` draws the avatar as SVG. It can be downloaded as a PNG.

| Read from the photo | Chosen by hand |
|---|---|
| Face shape, eyes, brows, nose, lips, hair length, beard, and skin, hair and eye colour | Glasses, head covering, clothes, curly hair, single lid and deep set eyes |

## Run it locally

```
npm start
```

Then open http://127.0.0.1:8765. There is nothing to install or build. The camera needs `localhost` or an https address. Run the checks with `npm test`.

## Limits

- The cut-offs in `match.js` are set by hand, not trained, so expect some wrong picks.
- Lighting affects colours, and shadows can look like a beard.
- Use a front-facing photo with a relaxed face.

## Third-party files

`vendor/` holds [`@mediapipe/tasks-vision`](https://www.npmjs.com/package/@mediapipe/tasks-vision) 1.5.0 (Apache 2.0) and Google's face landmarker and hair segmenter models.
