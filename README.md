# 💌 Aduu & Vanshika

A little corner of the internet built for **Vanshika** — by **Aduu**. 💕

No scores, no timers, no boss fights. Just curious questions, 40 flirty lines, six of his
favourites picked out in gold, and a boy waving at her very badly.

> *"Koi game nahi, koi score nahi. Bas tum aur main."*

Open **`index.html`** (or the live link) and start scrolling. 💋

---

## ✨ What's on the page

| Section | What happens |
| --- | --- |
| 💌 **Hero** | Aduu waves, blinks, and says something flirty every time she taps him — with hearts flying up |
| ⭐ **Best of Aduu** | The **6 hand-picked best lines**, in gold cards, numbered 01–06 |
| 💘 **Pickup lines** | A deck of **40 lines**, one at a time: tap, swipe, ← → keys, or 🔀 to shuffle. Best ones carry a gold "Aduu's best" ribbon |
| 🤔 **Curious questions** | **10 questions** on cards — tap to flip the card and read Aduu's honest answer on the back |
| 💋 **Send me a kiss** | Every tap rains hearts and counts up. Her kiss count is saved, so it keeps growing every visit |

Everything is built **for her phone first**, with kiss-pop sound effects made in the browser —
no audio files — and a mute button that remembers her choice.

## ✏️ Changing the words

Everything she reads lives in **`content.js`** — no other file needs touching:

```js
w.ADUU_SAYS     // what he says when tapped
w.PICKUP_LINES  // the deck — add `top: true` to any line to put it in "Best of Aduu"
w.QUESTIONS     // { q: "question", a: "Aduu's answer" }
w.KISS_MESSAGES // the line under the kiss button
w.HER_NAME / w.MY_NAME  // "Vanshika" and "Aduu" — used across the page
```

The **gold "Best of Aduu" section is driven by `top: true`** — mark as many lines as you
like with it (keep it to six for the neat grid) and they'll appear at the top *and* get the
⭐ ribbon in the deck.

Make the questions true for the two of you — that's the part she'll actually screenshot.

## 📱 On a phone

This is the version most of this was made for:

- **Fills the screen properly** — uses `svh` units and safe-area insets, so nothing hides behind
  the notch or jumps when the browser bar slides away
- **Bottom tab bar in thumb reach** — ⭐ Best · 💘 Lines · 🤔 Questions · 💋 Kisses, and it
  highlights whichever section she's reading
- **Add to Home Screen** — a real manifest and app icons, so it opens full-screen like an app
  (iOS: Share → Add to Home Screen · Android: ⋮ → Install)
- **Drag the line card** — it follows her finger, tilts, fades, then snaps into place
- **Tiny haptics** on every tap, flip and kiss (Android; iOS Safari ignores vibration)
- **Lighter on the battery** — no background blur or floating hearts on small screens
- **No clipped answer cards** — the flip cards size themselves to the longest side
- Tested at 320 / 360 / 390 / 430px: no horizontal scroll, every tap target ≥ 44px

## 🚀 Run it

No build step, no dependencies, nothing to install.

```bash
open index.html
```

Or serve it:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## 🌐 Deploy

Any static host, no configuration:

- **Vercel** — import this repo → framework preset "Other" → deploy. The site is at `/`.
- **GitHub Pages** — Settings → Pages → Source: `main`, folder `/ (root)`.

## 🗂 Repo layout

```
index.html              the site
style.css               all the styling (pink, gold, glass, mobile tuning)
content.js              ← every line, question and answer (edit me)
script.js               interactions: deck, flip cards, hearts, sounds, tab bar
manifest.webmanifest    makes it installable on her phone
icon.svg                the Aduu app icon (source)
icon-192.png            app icon, 192px
icon-512.png            app icon, 512px
icon-512-maskable.png   app icon for Android adaptive shapes
game/                   the old kiss-catching game, still playable
star-garden/            bonus: a cosy star-catching game
```

`game/` and `star-garden/` are older side-projects, kept around for fun — delete either
folder and nothing on the main site breaks.

## 💝 A note

Made by **Adarsh** — her **Aduu** — for **Vanshika**.

*I love you more than all the stars in the sky, and I had too much fun making this.* 💞
