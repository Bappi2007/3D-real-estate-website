# Design system and visual direction
## Identity
Aurelis Residences; refined architectural editorial style. Fictional twin towers with stone podium, glass, bronze accents, balconies and landscaped grounds. Prefer coherent architecture over excessive effects. Cormorant Garamond headings, Manrope body, local/system fallbacks. Use next/font where practical.

| Token | Hex | Role |
|---|---|---|
| midnight | #101820 | primary text, dark panels |
| champagne | #C5A572 | accents, selected mesh |
| ivory | #F5F2EB | page background |
| sage | #687B70 | landscape and secondary accents |
| white | #FFFFFF | cards |
Use midnight text on champagne; verify WCAG AA contrast, do not rely on gold text on white. Availability has text and icon, not color alone. Focus rings visible. Spacing 4/8/12/16/24/32/48/64; restrained 8–16px radii; 44px minimum touch target. Use CSS variables. Avoid generic gradients, excessive glassmorphism, tiny text.

## Route/scene matrix
| View | Composition and interaction | Mobile / fallback |
|---|---|---|
| / | Full viewport exterior, three-quarter camera, name and CTA in DOM, tower/floor rail | compact bottom selector, static exterior if WebGL fails |
| /explore/[tower]/[level] | orthographic top-down floor, four distinct units, info panel | stacked SVG map and unit list |
| /apartment/[id] | detailed labeled SVG, facts and viewing CTA | responsive SVG with zoom and accessible room list |
| /apartment/[id]/tour | immersive panorama, room tabs, back and booking | touch drag, still image + room description fallback |
| /#about | short project narrative and illustrative amenities | ordinary semantic content |
| /contact | ivory form, contextual unit summary, status | single-column form |

## Scene realism
Use meter scale, stone and glass PBR materials, believable slab thickness, restrained reflections, contact shadows and daylight environment. Use consistent tower orientation across views. Avoid expensive real-time reflections and excessive bloom. Architectural geometry is illustrative, not a construction plan. Use two distinct room panoramas with consistent aesthetic; verify they are true equirectangular images, not stretched flat photos.

## Interaction and accessibility
Show drag hint, reset camera, tower/floor controls, visible selected state, back navigation. Hover is enhancement only; touch and keyboard select. No scroll hijack. Reduced motion disables auto-rotation and animated travel. Keep form and navigation outside canvas. Use semantic headings, labels, aria-live status, keyboard focus management, escape to dismiss overlays. Desktop 1440/1024 and mobile 390/360 widths; no horizontal overflow. Loading states, asset error retry and fallback must be designed. Do not use fake progress.
