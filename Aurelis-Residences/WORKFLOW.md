# User workflow and state transitions
1. Landing: render semantic hero immediately; load 3D asynchronously. Visitor orbits building or uses floor selector; About/Contact/Book remain available throughout.
2. Select tower A/B and level 1–15. Default A/10 is an illustrative starting choice. Update label and highlight atomically. Switching tower retains valid level. View floor plan navigates to /explore/A/10.
3. Floor view: show four units, shared circulation and legend. Hover/focus previews details; tap/click selects. Card includes type, area, bedrooms, bathrooms, balconies, availability. Explicit link opens selected unit. Back restores floor via URL.
4. Apartment plan: show selected ID, labeled plan, room list, key facts and booking CTA. Tour link opens /apartment/A-10-01/tour. For unavailable unit, clearly label unavailable; offer general enquiry rather than confirmed booking.
5. Tour: default Living + Kitchen; drag to look around, switch Bedroom tab, reset view, return to plan or book. Loading/error/fallback per room. No forced tour before contact.
6. Contact: /contact?apartmentId=A-10-01 (optional). Show context and editable required fields. Validate client for UX, server for authority. Submit disables button and shows sending; success only on confirmed API success. On validation/network/SMTP error preserve values and show actionable message; timeout may mean delivery unknown, warn before retry. Success means request sent, not appointment confirmed.
7. Optional confirmation email only after mandatory primary email works.

## Navigation and state
URL owns tower, level, apartment; browser back/forward and direct refresh work. Room tab may be local state. Invalid IDs show recovery link. Global navigation remains keyboard accessible. Modal if used must trap focus and restore it; route-based forms preferred. Mobile has explicit selectors rather than hover. Reduced motion and WebGL fallback preserve core journey.

## Submission walkthrough
Show exterior orbit, floor highlight, floor cards, labeled plan, both panoramic rooms, mobile layout, real form submission and received email (redact personal info), then explain Next.js/R3F, Bun/Elysia, SMTP secrets, deployment and asset provenance. Optional video 5–10 minutes, accessible link.
