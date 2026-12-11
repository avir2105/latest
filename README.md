# Avinash Rajput — 3D Portfolio

An original, static 3D portfolio: a small low-poly **neon noodle-bar kiosk** on a dark stage. Physical objects are the navigation:

| Object | Opens |
|---|---|
| Hanging **PROJECTS** signboard | Six project cards, each with a walkthrough clip, role, summary and real results/status |
| **MENU** chalkboard | About, experience, education, skills |
| **Mailbox** | Contact (email, LinkedIn, GitHub, Hugging Face, résumé) |
| **CREDITS** plaque | Credits and licences |

A conventional menu (Projects / About / Contact / Credits) is always visible, so nothing depends on discovering objects. A readable **2D view** is one click away and is used automatically when WebGL is unavailable, loading takes too long, or the visitor prefers reduced motion.

Inspired by the idea of an interactive 3D noodle-shop portfolio (jesse-zhou.com). **No assets, code, identity or content were copied**; every mesh and texture here is generated procedurally in code.

## Run it

No server-side code and no keys. Any static host works (Tiiny Host, GitHub Pages, Netlify, `python3 -m http.server`).

```bash
python3 -m http.server 8000      # then open http://localhost:8000
```

To publish on Tiiny Host: zip the folder contents (`index.html`, `css/`, `js/`, `media/`, `assets/`) and drop the zip on tiiny.host, choosing a subdomain such as `avinash-rajput`. After you know the final URL, make the `og:image` / `twitter:image` meta tags in `index.html` absolute so link previews work.

## Edit the content

Everything (name, sign text, projects, experience, skills, contact, socials, camera limits, mobile quality settings) lives in one object: [`js/config.js`](js/config.js). Set `resume: null` to hide the résumé button. Add a booking link in `contact.booking`.

## Rebuild the 3D bundle

`js/app.js` is a minified bundle of `src/` plus Three.js.

```bash
npm install && ./build.sh
```

## What is in the box

- `src/scene.js` — procedural scene: kiosk, canopy, neon sign, bowls with rising steam, swaying lanterns, stools, cables, props, ground glow/reflection; limited orbit camera that re-frames on resize/rotation.
- `src/main.js` — loading, sheets (`<dialog>` with focus return, Escape, close buttons, browser-back and `#work-avigpt` style deep links), focusable hotspot buttons, 2D view.
- `media/*.mp4` — project walkthrough clips (see `tools/clips/clips.js`): recordings of each repo's real UI plus caption cards built from its README/reports. They are **not live demos**.

## Behaviour checklist (tested in headless Chromium with software WebGL)

- 390, 768 and 1440 px wide, plus 844×390 landscape: no horizontal overflow, scene re-frames after resize/rotation.
- Every hotspot opens by 3D click and by keyboard; Escape, close button and browser Back work; focus returns to the trigger.
- Camera can't go below the ground or lose the kiosk (azimuth, polar and zoom limits).
- No WebGL → 2D portfolio with all six projects. `prefers-reduced-motion` → starts in the 2D view; the 3D view is static (no steam, sway or damping).
- Render loop pauses when the tab is hidden, the stage is offscreen, or a sheet is open. Mobile uses lower pixel ratio, no shadows and fewer steam sprites.
- Sound: none (the site is silent).

Not verified: real-GPU frame rates, Safari, and physical touch devices.
