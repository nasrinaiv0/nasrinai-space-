# NasrinAI Space

An independent MOVO landing page and app directory. Built with React, Vite, CSS, Canvas and Three.js. No backend, accounts, environment variables or database are required.

## Run

Use Node 22.12 or later and npm.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. Run `npm run build` for static output in `dist/`. To check that build, stop the development server and run `npm run preview`. Serve from the domain root with HTTP range support for the video.

The first dev or production build fetches the 41 MB [MOVO guide](https://raw.githubusercontent.com/nasrinaiv0/movo/6febd31f317e8cf504d2fee2f434811f31258c22/public/movo-guide-v3.mp4). It verifies the SHA-256 digest before saving a local copy. For an offline build, place this recording at `public/assets/movo-guide-v3.mp4` before running npm. The finished site serves the guide from its own assets.

## Editing

- In `src/apps.js`, the order of `featured` controls the hero and live directory. Keep MOVO first for the featured demo. Edit the other groups to change the NasrinAI tools and prototypes.
- The seven launch destinations are web links. Check them before each public release. The Space tools route through the NasrinAI menu. Project links and contact actions are labeled separately.
- In `src/Scene.jsx`, Nova and the Earth background move as separate image layers. A projected field of stars animates in Canvas. The phone in `src/Phone.jsx` is an interactive 3D model. It loads near the product section and uses CSS perspective and screen fades on devices without hardware WebGL.
- The MOVO guide loads only on request. Keep the local MP4, chapter and step data, and WebVTT cues synchronized when replacing the tutorial. The transcript and the Steps view use the same step data. The Wallet, Transactions, and Budgets buttons open chapters 1, 3, and 8 respectively. Update the zero-based indices in `src/main.jsx` if you reorder chapters.
- Check the left and right arrow keys, swipe gestures, dock, audio toggle, contact dialog, phone tabs and chapter seeking on both small and large screens. Check reduced motion with the OS preference enabled.

## Artwork and sources

MOVO main at `6febd31` supplied its wallet mark, three tutorial screens with sample records, video guide, and timeline. The guide reflects main through PR #420. The open #421 draft was not treated as released functionality.

NasrinAI Space uses the silver mark from [NasrinAI](https://nasrinai.com/logo.png) and the distinct [Nasrin assistant icon](https://nasrinai.com/icon-512.png). QSwipe, Vayad and NForce use icons from their public apps. Orbit and Studio use illustrative Lucide glyphs. The Earth and the two transparent renders of Nova were created for this project. Their optimized files are in `public/assets`. Inter is self-hosted via Fontsource.

Design research included [Bruno Simon](https://bruno-simon.com/), [Lando Norris](https://landonorris.com/), [Dennis Snellenberg](https://dennissnellenberg.com/), [Rauno Freiberg](https://www.rauno.me/), [Jason Bergh](https://www.jasonbergh.com/), [Josh Comeau](https://www.joshwcomeau.com/) and [Micah Daigle](https://www.micahdaigle.com/). No artwork or implementation was imported from these sites.
