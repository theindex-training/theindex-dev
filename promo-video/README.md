# Promo video: what a trainee can do

A screen recording of the trainee's app for Instagram (Reels, 1080 × 1920, about 2:37, no sound), made from the real front end with invented data, plus the Bulgarian voice-over script. Recording it again after a UI change is one command.

What it shows, as Мария Иванова at West Gym (Пловдив) on Thursday 14 January 2027, 20:45:

1. Home: her punch card (5 trainings left) and the trainings of today and tomorrow.
2. Schedule: the week and its booking rules; her Saturday booking with a red ring around its cancel button (shown, never tapped); Friday 18:30.
3. The training: who coaches it, how many booked, its workout with the exercises and their videos.
4. Booking it: the confirmation, its cancel button ringed, the calendar buttons.
5. Home again: her booking, her subscriptions and the calendar of her trainings.
6. Badges: claiming Unbroken level 4 (the reveal), January's challenge, the Grand Slam, an achievement.
7. Notifications, then the post they lead to.
8. Community: a class, badges and personal bests of others; a 🔥 reaction.
9. Records: Fran's leaderboard, logging a new personal best (6:20), her new place.
10. Stats: her training partners, days, hours, coaches and gyms.
11. Dark theme and English, then back to Bulgarian and light.

Special badges never appear (they stay a surprise), nor do the holiday decorations (the date is after Jan 10).

## Files

| File | What it is |
|---|---|
| `data.mjs` | The demo world and every API answer the trainee's pages need (people, schedule, workout, subscription, badges, notifications, feed, records), with the little state the video changes. Change names, numbers and texts here. |
| `browser.mjs` | Chromium on an iPhone 15 Pro Max screen (430 × 932 pt at 3×, without the status bar and home indicator, which `compose.mjs` draws), serving theindex-front's production build from disk and answering `/api` from `data.mjs`. Bulgarian, light theme, signed in, the clock at the story's time. |
| `record.mjs` | The script of the video: taps (with a finger mark), a pulsing ring for what is pointed at but not tapped, scrolling and typing at a human pace. Captures the screen at 1290 px wide with its timestamps. |
| `compose.mjs` | The final video: the recording in a phone frame on a dark background, the status bar (20:45; white glyphs while the app is dark), a logo card at the start and at the end, and one clip per scene. |
| `explore.mjs` | Full-page screenshots of the trainee's pages with the demo data, to check data changes quickly. |
| `voiceover.md` | The Bulgarian voice-over, scene by scene with timings. |
| `assets/` | The portraits and badge artwork used in the demo (the portraits were provided for this video). |

## Run it

Needs Node 22+, ffmpeg, a checkout of theindex-front next to theindex-dev (or `FRONT_DIR=/path/to/theindex-front`), and network access to Google Fonts and YouTube's thumbnails (`i.ytimg.com`).

```bash
cd ../theindex-front && npm ci && npm run build && cd ../theindex-dev/promo-video
npm install                      # Playwright
npx playwright install chromium  # once
node explore.mjs out/explore     # optional: screenshots of the pages with the data
node record.mjs --check          # optional: the flow in a few seconds, a screenshot per scene in out/check
node record.mjs                  # records out/frames (about 2:35, about 500 MB)
node compose.mjs                 # out/theindex-promo.mp4, out/clips/*.mp4, out/timeline.json
```

`out/` is not committed. After a change to the flow, the scene times in `out/timeline.json` move, so update the timings in `voiceover.md`.

Notes:
- The capture runs Chromium with `--force-device-scale-factor=3`; without it the screencast comes at 430 px wide.
- The date field follows the OS locale, so Chromium starts with `LANG=bg_BG.UTF-8` (otherwise it shows 01/14/2027).
- The gym's address is left out (`address: null`), so no invented address of a real gym appears on screen.
