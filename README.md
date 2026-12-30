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

Everything is responsive (built for her phone first), with kiss-pop sound effects made in
the browser — no audio files — and a mute button that remembers her choice.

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
index.html      the site
style.css       all the styling (pink, gold, glass)
content.js      ← every line, question and answer (edit me)
script.js       the interactions: deck, flip cards, hearts, sounds
game/           the old kiss-catching game, still playable
star-garden/    bonus: a cosy star-catching game
```

`game/` and `star-garden/` are older side-projects, kept around for fun — delete either
folder and nothing on the main site breaks.

## 💝 A note

Made by **Adarsh** — her **Aduu** — for **Vanshika**.

*I love you more than all the stars in the sky, and I had too much fun making this.* 💞
