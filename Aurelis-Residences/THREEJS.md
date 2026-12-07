# Three.js implementation specification
## Exterior
Use R3F Canvas, perspective camera (FOV ~40–50), OrbitControls with bounded polar angle, distance and target. Example site 90×65 m; towers ~22×20 m, 15 levels at 3.2 m each; tower centers x=-17,+17. Ground y=0, podium ~1 m. Floor center y=1+(level-0.5)*3.2. Camera initial [85,65,95], target [0,22,0]; tune framing for mobile. Near/far ~0.1/300. These are starting values, not verified architectural dimensions.

Build each floor as a group with stable tower/level metadata, slab, facade, window and balcony modules. Use instancing for repeated facade parts, shared geometries/materials; keep selectable floor proxy meshes separate. Avoid overlapping pick volumes; raycast closest visible floor; stop propagation on selection. Highlight selected floor using dedicated translucent/emissive band or outline without mutating shared material; hover differs from selected. DOM floor buttons update the same state; show exact level and tower. View floor plan navigates to correct route. Pointer drag must not accidentally select a floor (movement threshold).

## Floor overview and plan
Use top-down SVG or orthographic scene; four unit polygons with shared corridors/core, each bound to inventory ID. Hover/focus previews facts; tap/click selects persistently; explicit View apartment button navigates. SVG is sufficient for mandatory floor view. Plan uses viewBox, walls, doors, windows, furniture outlines, labels and illustrative dimensions; derive facts from inventory. Provide keyboard-accessible unit buttons and text room list. Ensure plan layout corresponds to unit type, not a mislabeled generic image.

## 360° rooms
Use two licensed or original 2:1 equirectangular panoramas (Living + Kitchen, Bedroom), preferably 2048×1024 or 4096×2048 compressed. Map texture to inside of sphere with BackSide material or inverted geometry (not both); camera at center; unlit material, correct color space and orientation. Use yaw/pitch drag, clamp pitch near poles, FOV zoom within sensible limits; no camera translation. Room tabs swap texture with loading/error state, reset orientation or preserve intentionally. Check seam and poles, drag on touch, keyboard arrows and reset. A flat image or simple carousel is not a 360° tour. If panoramas unavailable, build two actual navigable procedural room scenes with camera fixed at center; document method and test full rotation.

## Motion map
| Trigger | Response | Alternative |
|---|---|---|
| drag exterior | orbit | reset and keyboard orbit buttons |
| floor select | highlight, optional short camera focus | immediate state for reduced motion |
| view plan | route change | normal link |
| room tab | swap panorama | keyboard tab controls |
| lighting toggle (optional) | environment and lights change | text-labeled buttons |
Cancel camera tween on manual interaction/unmount; do not fight OrbitControls. No forced scroll or autoplay; honor prefers-reduced-motion.

## Performance and fallback
Cap DPR ~1–1.5 on mobile, ~2 desktop; use adaptive quality, limited shadow maps, baked/static lighting where possible. Demand rendering for static views with invalidate on changes; continuous only while controls/animation require it. Lazy load panoramas; preload next room only after hero interactive. Dispose owned textures/materials; do not dispose shared resources prematurely. Handle WebGL context failure with static exterior, floor buttons, SVG plans and room stills. Target usable 30fps on ordinary laptop/mobile; measure rather than claim. Track asset sizes and test slow network. Keep source/license manifest in README; no unlicensed assets or hotlinks.
