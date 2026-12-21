# CampusFind — Campus Lost & Found Platform

A modern, high-craft campus lost-and-found web application built with **React 18**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, **Lucide Icons**, **QRCode**, **canvas-confetti**, and hardware-accelerated **interactive CSS 3D transforms**.

> **Demo Mode Notice:** This build uses local browser state persisted to `localStorage` with clearly labeled sample data and offline-safe SVG artwork. No external backend server, real email delivery, or hardcoded API keys are included.

---

## Highlights & Features

- **Apple / Linear / Notion-Inspired UI & Dark Mode** — Soft frosted-glass cards (`backdrop-blur`), layered shadows, **Light / Dark Mode toggle** persisted to `localStorage`, Framer Motion spring transitions, staggered card entrances, and a celebratory confetti burst when an item is marked **Returned**.
- **Interactive 3D Split Hero** — Left side holds the headline, subcopy, unified search bar, and prominent **Report a Lost Item** / **I Found an Item** CTAs. Right side renders an interactive 3D floating campus stage (Campus ID, Keys, Headphones, Backpacks, Map Pin) with mouse/touch parallax and a lightweight static grid fallback on small phones.
- **Quick Search Command Palette (`Cmd/Ctrl + K`)** — Instant keyboard-navigable search for listings, campus map jump, theme toggle, and quick actions.
- **Live Campus Stats Strip** — Displays **Items Reunited**, **Active Listings**, and **Average Return Time** computed live from app data.
- **Grid / Interactive Campus Zone Map View** — Toggle between the filterable grid and an interactive stylized campus map showing Lost/Found pin clusters across Library, Cafeteria, Hostels, Academic Blocks, Sports Complex, Student Union, Arts Hall, and Transit Hub.
- **Smart Potential Matches** — Detail views automatically rank similar opposite-type items (e.g., matching Lost posts shown on a Found listing) by category, zone, date proximity, and shared keywords.
- **Printable QR Code Noticeboard Poster** — Generate a real scannable QR code flyer with `@media print` styling and PNG download for campus bulletin boards without printing personal contact info.
- **Optional Reward / Appreciation Note** — Non-required thank-you note toggle on Create/Edit Listing (with guidance against upfront fees).
- **In-App Notification Bell Feed** — Real-time local notifications for claim updates, potential matches, returned items, and moderation alerts.
- **4-Digit Return Verification Code** — Accepting a private claim generates a private 4-digit code both parties confirm together at a staffed public campus desk inside the Safe Return Handoff Checklist.
- **Admin Moderation & Restore** — Review flagged posts, dismiss reports, close listings, soft-remove unsafe posts, and **Restore** removed listings anytime.
- **Emergency Security Contacts & Privacy** — Footer and Safety pages include placeholder campus security dispatch info, safe-return rules, and a live privacy scanner alerting users before posting emails, phones, room numbers, or ID digits.

---

## Demo Accounts

Switch roles in one click on the **Sign In** page (manual password for demo accounts: `campus-demo`):
- **Alex R. (Student)** — Has an Accepted claim with a 4-digit Return Verification Code (`4829`), bookmark watches, and potential-match notifications.
- **Priya N. (Campus Staff)** — Has a Pending incoming claim ready to accept/decline.
- **Jordan L. (Moderator)** — Unlocks the Admin Moderation Panel with 2 flagged demo listings.

---

## Getting Started

```bash
npm install
npm run dev      # Start Vite dev server (http://localhost:5173)
npm run build    # Type-check with tsc and build production bundle in dist/
npm run lint     # Run ESLint
npm run preview  # Preview the production dist/ bundle locally
```

---

## Next Steps for Production Backend Integration

Persistence is cleanly isolated in `src/utils/storage.ts` and `src/context/AppContext.tsx`:

1. **Authentication & SSO** — Replace local demo auth with Supabase Auth, Firebase Auth, Clerk, or university SAML/OIDC SSO.
2. **Database & RLS** — Store `users`, `listings`, `claims`, `reports`, `notifications`, and `bookmarks` in PostgreSQL/Supabase with Row-Level Security so `privateDetails`, `claims`, and `returnCode` are never exposed publicly.
3. **Media Storage** — Move uploaded images to S3 / Supabase Storage / Cloudflare R2 with server-side MIME validation, resizing, and EXIF stripping.
4. **Notifications** — Trigger email or campus push notifications for claims, matches, and moderation actions without exposing raw contact info.
5. **Security** — Add rate limiting, CAPTCHA/bot protection on public reports, audit logging, and server-side validation.
