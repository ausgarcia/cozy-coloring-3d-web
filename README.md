<p align="center">
  <img src="public/icon.svg" alt="CozyColoring3D app icon" width="96" />
</p>

<h1 align="center">CozyColoring3D</h1>

<p align="center">
  A cozy coloring game where you paint isometric 3D dioramas and set their lighting, on the web and Android.
</p>

<p align="center">
  <a href="https://ausgarcia.github.io/cozy-coloring-3d-web/"><strong>Play in the browser</strong></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/ausgarcia/cozy-coloring-3d-web/releases/latest"><strong>Download the Android APK</strong></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/ausgarcia/cozy-coloring-3d-web/releases">All releases</a>
</p>

## Screenshots

### Desktop

| World map | Scene editor |
| :---: | :---: |
| <img src="docs/screenshots/desktop-home.png" alt="World map on desktop with completed, unlocked, and locked scenes" width="440" /> | <img src="docs/screenshots/desktop-editor.png" alt="Cozy Study scene in the desktop editor" width="440" /> |

### Mobile

| World map | Coloring objects | Lighting |
| :---: | :---: | :---: |
| <img src="docs/screenshots/mobile-home.png" alt="World map on mobile" width="240" /> | <img src="docs/screenshots/mobile-editor.png" alt="Cozy Study scene with object palettes on mobile" width="240" /> | <img src="docs/screenshots/mobile-lights.png" alt="Teahouse Garden scene with lighting controls on mobile" width="240" /> |

## Features in Release (`v0.1.6`)

**Scenes and progression**

- 23 isometric scenes, from a study and a teahouse garden to a mountain onsen and a clockwork observatory
- Pannable world map: finish a scene to unlock the ones next to it
- 3D thumbnails that show your own colors, with progress per scene and overall
- Confetti when a scene reaches 100%

**Coloring**

- Tap an object to select and color it, or turn on Brush to paint each object you tap
- Six palettes (Cottage, Matcha, Pastel, Dusk, Cafe, Gray) plus your ten most recent colors
- Custom color picker with a gradient chart, hue slider, and hex input
- Undo, redo, erase one object, or clear the whole scene
- Rotate, pan, and zoom the scene, then reset to the isometric view

**Lighting**

- Separate colors for ambient light, sun, lamp, and backdrop
- Brightness controls, sun angle, and a lamp on/off switch
- Five light palettes and five mood presets, such as Golden Hour and Moonlit Chill

**App**

- Colors and lighting save automatically on the device
- Installable Android APK (Android 8.0 or later) and web app manifest

## Features in Prerelease

There is no prerelease newer than `v0.1.6`. The last one, `v0.1.0-alpha.5`, is already included in the stable release.

Unreleased on `main`:

- Browser version hosted on GitHub Pages, deployed on each push to `main`
- Relative asset paths, so the web build works from a subdirectory

## Tech Stack

- React 19, TypeScript, and Vite 6
- Three.js for scenes, lighting, and shadows
- Capacitor 9 for the Android app and native storage
- GitHub Actions for APK releases and GitHub Pages

## Development

Use Node.js 24, the version used in CI for the APK build.

```bash
npm ci
npm run dev      # http://localhost:5173
npm run build    # type-check and build to dist/
npm run preview  # serve the production build
```

To build a debug APK, you also need JDK 21 and the Android SDK:

```bash
npm run android:sync
cd android
./gradlew assembleDebug
```

Pushing a `v*` tag builds the APK and publishes a GitHub release. Tags with a hyphen, such as `v0.2.0-alpha.1`, are published as prereleases.

## License

Copyright (c) 2026 Austin Garcia. All rights reserved. See [LICENSE](LICENSE).
