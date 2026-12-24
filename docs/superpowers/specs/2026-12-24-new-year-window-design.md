# 11:59 — a New Year greeting in one window

Design doc. Written 24 Dec 2026. Build window: one day. Ship before 31 Dec 2026.

## Intent and the why

A scroll-driven short film, about 60–90 seconds of scrolling, that compresses
the last hour of the year into one window and ends on a single line:

> Happy New Year to you and your family.

It is a greeting card that behaves like a film. The viewer scrolls; the clock
moves from 23:00 to midnight; the city outside the glass wakes up; fireworks
go off; the line lands.

It exists because a friend built a short-film website as a private gift
(3:37 — a Copenhagen courtyard, November to Christmas Eve, React + three.js +
synthesised Web Audio) and the owner of this project wants to make something
in that spirit, in his own voice, as a New Year greeting.

## Who it is for

Sent by hand over WhatsApp to a small number of people: a friend, and a senior
colleague ("sir"). Same link for everyone.

**The place is Pune**, 18.52° N, 73.86° E, IST. Decided — not a composite
Indian city, not two cities. The exterior should be recognisably Pune to
someone who lives there.

Consequences that follow from this and must not be reversed without asking:

- **No personalisation.** No name in the page, no `?to=` parameter, no photos,
  no private references. Whoever opens it must not feel they received someone
  else's card.
- **No hidden reveal.** Nothing to hunt for. A viewer who scrolls once, on a
  phone, at speed, gets the whole thing.
- **It must land in under two minutes** and work with the sound off.
- **Phone first.** Most views will be a mid-range Android in a WhatsApp
  in-app browser.

## Goals

1. One continuous scene — one window — that visibly changes as the hour runs out.
2. A real sense of time passing: the clock, the light, the sound.
3. One line at the end, earned by everything before it.
4. **Under two minutes, start to finish.** A scroll film's length is set by the
   viewer, not the author, so this is controlled by total scroll height: target
   **600vh**, which a steady comfortable scroll crosses in roughly 100 seconds.
   Tune the height against a real phone, not against theory. Of that, about 20 s
   belongs to Jethalal's window and about 12 s to midnight.
5. 60 fps on a current phone, no worse than 30 fps on a 4-year-old one.
6. Readable and complete with audio muted and with `prefers-reduced-motion`.
7. Finished and deployed inside one working day.

## Non-goals

- Multiple rooms, photographs, sticky notes, a making-of page.
- Any person, anywhere in the film, **with exactly one exception** (see
  "The one window with someone in it"). No other silhouettes, no figures on
  balconies, no lives in the windows opposite.
- Any narrative beyond "the hour runs out".
- Audio files. All sound is synthesised, or there is no sound.
- Search engine presence. `noindex` — the link is shared by hand.

## Anti-goals — what would make this a failure even if it works

- **Reading as a copy of 3:37.** No falling leaf, no sticky-note board, no
  Copenhagen, no months-passing structure, no date-reveal. And, explicitly at
  the owner's direction: **no neighbours.** The buildings opposite are light and
  geometry. 3:37 made the windows across the yard into somebody's life; this one
  does not go there — with one deliberate, single exception the owner asked for
  by name (see "The one window with someone in it"). One window, one hour, one
  line.
  If a viewer who has seen both thinks "he reskinned his friend's site", the
  project failed.
- A loading screen longer than the film.
- Sound that starts without being asked for.
- Jank. A beautiful scene at 12 fps is worse than a plain one at 60.

## Constraints

- One day of build time, today being 24 Dec 2026.
- Canvas 2D, decided (see Approaches).
- Target bundle: under 150 KB gzipped including fonts. No 3D engine.
- Deployed on Vercel, free tier, static.
- Starting from an empty directory:
  `/home/admin1/Desktop/Personal_Projects/short_film_website`.

## Approaches considered

| Approach | Trade-off |
|---|---|
| **Canvas 2D layered scene** (chosen) | Film quality and full control over the look; runs on any phone; ~1 day. Everything must be drawn procedurally, so the art is geometry, not illustration. |
| three.js, as 3:37 uses | Real light bloom on glass and snow — genuinely prettier. Rejected: ~1 MB engine, shader work, and a serious risk of not shipping. Impossible in one day. |
| CSS + SVG + scroll-driven animations | Done in ~3 hours, tiny. Rejected: reflections, depth and fireworks go flat; reads as a nice web page, not a film. |

Chosen: **Canvas 2D**, at the owner's direction.

## What the viewer gets

A title card. A button. Then one scroll.

### Scroll map

Progress `t` runs 0 → 1 over roughly 600vh of scroll. Each beat below is a
range of `t`; the scene interpolates continuously between them, it does not cut.

| t | Clock | What is on screen |
|---|---|---|
| 0.00–0.14 | 23:00 | Dark room. The window is mostly *reflection* — you see the room behind you more than the street. Two or three lit windows opposite. Parvati and Taljai still sharp on the horizon. Distant traffic. |
| 0.14–0.28 | 23:20 | More windows lit — tube-light white against bulb-yellow. Haze begins; Taljai softens first. Dew creeps in from the corners of the pane. The reflection fades as the outside brightens. |
| **0.28–0.52** | **23:30–23:45** | **Jethalal's window — the middle act.** Roughly 20 seconds of the film's ~100. Five beats, below. The quiet film stops and something funny happens across the street. |
| 0.52–0.68 | 23:50 | Back to quiet, and the quiet is deeper for the interruption. The street glows sodium-yellow, Diwali string lights on a parapet, haze at its thickest — Taljai gone, Parvati's temple light the last warm point on the horizon. Single early crackers, small and distant. |
| 0.68–0.86 | 23:59 | Every window lit, every light halated by mist. Condensation heavy at the edges of the glass. The sound thins out — held breath. |
| 0.86–0.92 | last 10s | Numerals **10 … 1** cross the glass, one per scroll beat, large and thin. |
| 0.92–1.00 | **00:00** | Crackers fill the sky above the rooftops, their light landing on the parapets and the wires. **The moon rises** over the east roofline — the real one, a waning half, rising at midnight exactly as it does that night. Bells. A five-note piano phrase. The reflection returns for one moment and the room behind is empty — the viewer is *at* the window, not watching it. Then the line: **Happy New Year to you and your family.** and, under it, **2027**. |

Scrolling past the end does nothing; the last frame holds.

### Text sketch of the midnight frame

```
┌──────────────────────────────────────────────┐
│                                              │   room, almost black
│    ╔════════════════════════════════════╗    │
│    ║   ·  ✺      ✺         ·      ✺     ║    │   fireworks over roofline
│    ║        ▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁          ║    │
│    ║   ▁▁▁▁█ ▣ ▣ ░ ▣ ░ ▣ ▣ █▁▁▁▁        ║    │   building opposite,
│    ║   █ ▣ ░ █ ▣ ▣ ▣ ░ ▣ █ ░ ▣ █    ☾   ║    │   windows lit, real moon
│    ║   ░░░░░░░░░░░░░░░░░░░░░░░░░        ║    │   snow on the yard
│    ╚════════════════════════════════════╝    │
│                                              │
│      Happy New Year to you and your family    │   handwriting, centred
│                    2027                      │
└──────────────────────────────────────────────┘
```

## The how, as decided

Decisions already made. A builder should not relitigate these.

- **Stack:** Vite + vanilla JavaScript. No React — the only UI state is
  "started / not started", and React is ~45 KB that buys nothing here.
  (Owner's direction was Canvas 2D; dropping React is my call, for the
  one-day budget.)
- **One `<canvas>`**, device-pixel-ratio aware, capped at DPR 2. A tall
  empty spacer element provides the scroll; the canvas is fixed behind it.
- **Scroll → `t`:** read `scrollY` once per frame in `requestAnimationFrame`,
  never in a scroll listener. Smooth `t` toward the raw value with a lerp
  (~0.1 per frame) so flicking a phone does not snap the film.
- **Layers, back to front:** sky and stars → fireworks → building
  opposite → lit windows → yard → haze and mist →
  glass (dew, condensation, reflection) → window frame and room, drawn as a
  static vignette. The moon is drawn last of the sky layers, and only after
  t 0.92.
- **The real moon.** At 23:00 IST on 31 Dec 2026 the moon is **22.3 days old
  and 49% illuminated — a waning half moon, with last quarter falling that very
  evening, around 20:00 IST.** A last-quarter moon rises near local midnight.
  So in Pune the moon comes up **at midnight**, with the crackers — it is not a
  mid-film event, it is part of the final frame. Lit on its *left* limb (waning,
  northern hemisphere), low and east, behind haze.
  Computed from the 6 Jan 2000 18:14 UTC new moon and a 29.530589-day synodic
  month. **That model carries up to ~half a day of error: verify phase and
  moonrise against a real ephemeris before drawing it.** If the ephemeris
  disagrees, the ephemeris wins.
  The phase is **hardcoded to 31 Dec 2026**, to match the hardcoded 2027 on the
  final card. Do not make it re-derive for later years — a live moon under a
  frozen year is the one visible lie in a film whose whole claim is that this
  part is true.

- **Weather: a late-December Indian winter night.** No snow, no rain, no
  sleet — faking snow over Pune or Bhilai is the single thing that would make
  this look like a borrowed Copenhagen. Instead a single `haze` value rises
  across t 0.30–0.85: the lights opposite go soft and halated, distance greys
  out, the far roofline dissolves first. Bhilai genuinely fogs over in late
  December. On the glass: **dew and condensation**, not frost, accreting from
  the corners and never receding. Air still — no wind in the particles.

- **Installable.** A `manifest.webmanifest`, a 180 px apple-touch-icon and the
  mobile-web-app meta tags, so added to a home screen it opens without browser
  chrome. Fifteen minutes, and it is the difference between a link and a thing.
- **The reflection** is the key visual idea: a second, dimmer pass of the room
  composited over the glass with `globalAlpha`, whose opacity falls as the
  outside brightens. It is what sells "I am inside looking out".
- **Text is DOM, not canvas** — real `<p>` elements positioned over the canvas,
  so it is selectable, accessible, and crisp. Driven by the same `t`.
- **Audio, Web Audio, synthesised — continuous, everywhere, scroll-reactive.**
  At the owner's direction there is **no silent stretch in the film**. Every
  value below is a function of `t`, so the soundscape scrubs with the picture.
  Nothing plays until the title card is dismissed via *start*; a mute toggle is
  visible at all times and persists in `localStorage`.
  - **Bed — distant traffic, t 0 → 1, never absent.** Brown noise through a
    lowpass whose cutoff rises 180 Hz → 500 Hz and whose gain dips through the
    held-breath beat and swells at midnight. A slow random LFO on the cutoff
    gives passing vehicles. This is the layer that guarantees sound everywhere.
  - **Dogs**, t 0.05–0.80: two or three short filtered bursts an "hour" apart,
    far off, panned wide.
  - **Temple bell from Parvati**, a single struck tone around t 0.30 and again
    at 0.66 — three detuned sine partials, 4 s decay, very low gain. The warm
    point on the horizon gets a sound as well as a light.
  - **Distant crackers build across the whole hour**, t 0.20 → 0.92, rising from
    one stray pop a beat to a scatter. Short filtered-noise bursts, 30–80 ms
    decay, random pan, reverb-less and dry so they read as *far*.
  - **The anar**, t 0.37–0.52: a faint hiss that rises as he fumbles with it,
    then a soft fizzing fountain. See the note on the gag below — this is
    ambience, not scoring.
  - **Midnight**, t > 0.92: the crackers go from scatter to a wall, close and
    overlapping, with a few deep bursts underneath. Crackers crackle; they do
    not boom.
  - **Piano**, at midnight: sine + triangle with a short ADSR, a five-note
    phrase, the only melodic sound in the film.
  - **Latching:** every discrete event fires once when `t` first crosses its
    threshold and does not re-arm on scroll-back. A fast flick from 0.1 to 0.95
    must not fire every event in the film at once — on a jump of more than 0.15
    in one frame, skip the events passed over and arm only the current beat.
  - **Budget:** no sample files, no reverb convolution, under 12 simultaneous
    nodes. All of it is oscillators and filtered noise.

- **Fonts:** EB Garamond for the clock and the year, Caveat for the final line,
  self-hosted woff2, preloaded, with a system fallback so nothing blocks paint.
- **Accessibility:** `prefers-reduced-motion` renders the beats as discrete
  still frames with no particle motion and no auto-advance; the full text of
  the film is present in the DOM regardless.
- **Performance budget:** fireworks capped at 120 particles, snow at 150, both
  halved below 420 px wide. Everything is `ctx` primitives — no per-frame
  image decode, no filters, no shadows in the hot path.
- **Meta:** `og:title` "Happy New Year", `og:description` the final line, a
  1200×630 card image exported from the midnight frame, `noindex, nofollow`.

## The one window with someone in it — the middle act

The owner asked for a glimpse of **Jethalal from *Taarak Mehta Ka Ooltah
Chashmah*** — his favourite character — and then asked for it to run about
**20 seconds** with "some funny scene". So it is not a glimpse. It is the
film's middle act, roughly a sixth of the runtime, and the one place where the
film is funny.

### The hard rule

**Do not draw the character's likeness. Do not use any still, frame, logo,
music, catchphrase or named scene from the show.** It is Sony SAB / Neela Film
Productions' property. Everything here is **original physical comedy performed
by a silhouette**, read through a lit window at a distance. The resemblance is
carried by *shape and behaviour* — round-bellied, white shirt, too eager, too
close — not by a face and not by a quotation.

A viewer who has never seen the show must read the whole thing as "a man across
the street is having a bad time with a firework" and laugh anyway. A viewer who
watches it recognises the shape in half a second. **If it needs a caption or a
name to land, it has failed — cut the caption, not the window.**

### Why the comedy is physical and wordless

At 30–40 px tall, behind haze, through two panes of glass, nothing reads except
posture and timing. That constraint is a gift: it rules out everything that
would have been a copyright problem, and silhouette slapstick is the oldest
reliable comedy there is.

### The scene, in five beats

Second-floor window of the near building, slightly off-centre so the eye finds
it rather than lands on it. The whole thing is a pure function of `t`, so the
viewer can scrub it back and forth and the timing holds.

| t | Beat |
|---|---|
| 0.28–0.32 | The window goes from dark to **TV-lit** — warm yellow, flickering at a slow irregular rate, washing the ceiling. A round-bellied silhouette settles in front of it with a plate. |
| 0.32–0.37 | He leans in closer to the screen. Then closer. Nose almost on it. |
| 0.37–0.43 | He notices something outside. He comes to his own window and opens it. On his parapet sits an **anar** (a ground firework). He reaches out with a long stick to light it. It does not catch. He leans further out. Further. |
| 0.43–0.48 | **It goes off.** A hard white-gold spark fountain fills his window, the silhouette flails backwards out of frame, and the plate goes up and comes down. The light in his room gutters. |
| 0.48–0.52 | A pause. He reappears at the window, perfectly still for a moment, dusts himself off with great dignity, and goes back to the TV. The anar keeps burning cheerfully on the parapet. |

Then the film moves on and **never returns to that window**. It stays lit for
the rest of the hour, nothing more happens in it, and that is the joke's exit.

### What makes it work

- **The spark is the only hard light in the film before midnight.** It is also
  the only moment the haze clears locally. It rhymes forward to the crackers at
  00:00 — one small failed firework now, the whole sky later.
- **The gag is not scored, but it is not silent either.** The owner asked for
  sound everywhere, and the bed and the distant crackers carry on through the
  whole beat. What the window itself gets is only the anar: a faint hiss, then a
  soft fizz, at the volume of something happening across a street. **No comedic
  stings, no music, no sound for the man himself** — no thump when he falls, no
  clatter for the plate. The comedy stays in the picture. Ambience, not
  scoring: you are overhearing it, not being told it is funny.
- **Comedy, then quiet.** The beat after it (23:50) is the stillest in the film.
  The laugh is what makes that stillness land.
- Tonally the film must survive it. One recipient is a senior colleague: a man
  mishandling a firework on his balcony reads as warmth. A gag with a punchline
  written on it reads as a gag.

### Rigging it

A silhouette built from six or seven filled primitives — head, body, two arms,
two legs, plate — posed by a small keyframe table interpolated on `t`. No
sprite sheet, no images, no skeleton library. About 2 hours including the
timing pass, which is where almost all of it goes: the gag is 90% timing.

## Settled, in answer to the builder check

These were ambiguous in the first draft. They are decided now; do not reopen.

- **The title card is an overlay and the scroll is gated.** The card sits over
  the canvas, the page is scroll-locked, and it offers two ways through: *start*
  (unlocks audio and releases the scroll) and *continue without sound*. Both
  release the scroll; `t` then runs 0 → 1 across the film, so no scroll range is
  spent on the card. This matters because a WhatsApp in-app browser will not
  play audio without a gesture — gating it is the only way the sound work is not
  wasted on most viewers.
- **Everything visual is a pure function of `t`.** Particles are deterministic
  from a seeded PRNG indexed by `t`, so scrubbing backwards rewinds the picture
  exactly and there is no particle state to corrupt. **Audio events latch**: the
  crackers and the piano fire once when `t` first crosses their threshold and do
  not re-arm on scroll-back. Visual determinism, audio latching — that split
  avoids both a state machine over the scene and a stutter-loop of bells when
  someone flicks a phone at the end.
- **Desktop and landscape are a real composition, not a scaled phone.** The
  canvas fills the viewport; the window frame is laid out in viewport-relative
  units, so a wide screen sees more roofline and more street rather than more
  empty room. One named recipient will open this on a laptop. Minimum sensible
  width 320 px, no maximum.
- **The clock is on screen**, small, lower-left, on the glass, in tabular
  numerals. It runs continuously, not in snaps, and non-linearly: minutes pass
  quickly early and crawl through the last beat, which is what the hour actually
  feels like.
- **`prefers-reduced-motion` is the same film with the motion removed** —
  same scroll, same beats, particles frozen in place, no parallax, no halation
  flicker. Not six separate stills with their own navigation; that would be a
  second UI built in the last hour of the day.
- **Screen-reader DOM copy** mirrors the on-screen words and adds one plain
  sentence per beat describing what is outside the window.
- **The build day is 24 Dec; the days to 31 Dec are buffer, not scope.** Do not
  spend them adding; spend them cutting and polishing.

## What is left to the builder

- Exact palette for each beat. Intent: deep indigo and near-black at 23:00,
  warming through amber window-light, to violet and gold at midnight. A
  colour script of six swatches, one per beat, before any scene code — the one
  thing worth borrowing from how 3:37 was made.
- The geometry of the buildings opposite. Intent, and this is what makes it
  read as India rather than anywhere: flat concrete rooftops at uneven heights,
  parapet walls, **water tanks on the terraces**, a tangle of electrical wires
  crossing the frame, an air-conditioner box or two, Diwali string lights left
  up on one parapet, a neem or gulmohar breaking the roofline, sodium-yellow
  street light below. All of it rectangles and lines — no harder to draw than a
  Danish window.
  **And, Pune specifically: two named hills on the horizon.** Not a generic
  ridge — these, drawn as distinguishable silhouettes:
  - **Parvati Tekdi**, nearer and sharper, with the **Devdeveshwar temple
    crowning it** — a small lit shrine shape at the summit and the faint line of
    the 103 steps running up its face. The temple light is the only warm point
    on the whole horizon, and it stays lit all hour.
  - **Taljai Tekdi** behind and to the side, lower, broader, a darker **forested
    mass** with a soft irregular treeline edge rather than a clean ridge — and
    unlit, because Taljai is unlit.
  Together they are the shape that makes this Pune and nowhere else. They cost
  three paths. They also give the haze something to swallow first: **Taljai
  dissolves into the mist before Parvati does, and Parvati's temple light is the
  last thing on the horizon to go** — a pinprick of warm in grey, still there at
  midnight.
- Easing curves between beats.
- Whether snow drifts left or right, and how wind gusts modulate it.
- The five notes of the piano phrase.

## Order of work, for one day

1. Colour script — six swatches. (30 min)
2. Vite scaffold, canvas + DPR + resize + rAF loop + smoothed `t`, with `t`
   shown on screen as a debug readout. (45 min)
3. Static layers: sky, building, window frame, room vignette. (2 h)
4. Beat interpolation — the scene correctly reflects any `t`. (1 h)
5. Haze progression, dew, lit windows, reflection. (1.5 h)
6. Hills with the temple light, moon, crackers, the midnight frame. (2 h)
6b. **Jethalal's window: silhouette rig, five beats, timing pass. (2 h)**
7b. **Audio: the continuous bed plus every layer above. (2 h, no longer 1)**
7. Text layer and the final line. (45 min)
9. Title card, mute, reduced motion, manifest, OG card, deploy. (1 h)

Total ~11 h. Tight but real, because nothing here needs art assets or a 3D
engine — it is all `ctx` primitives and arithmetic.

**Total ~14 h, which is more than one day.** Stated plainly rather than hidden:
the 20-second middle act added ~2 h of animation and timing, and making the
sound continuous across the whole film added another ~1 h on top of that. To
hold the one-day budget the first two cuts below are planned, not contingent.

**Audio is no longer cuttable.** At the owner's direction it runs everywhere,
so it is built at step 7b and the film is not shippable without it.

Cut in this order: **dew detail** (planned), **the countdown numerals**
(planned), then the dogs, then the plate in beat 4, then the second temple bell,
then beat 2 of the gag. **Never cut** the traffic bed, the midnight crackers,
the piano, the two hills, Parvati's temple light, the moon, the reflection, the
five beats' timing, or the line.
