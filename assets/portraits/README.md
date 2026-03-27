# assets/portraits/

Place your portrait images here and update the `src` attributes
in `index.html` accordingly.

## Horse portraits (3 states, suspicion-driven)

| File           | When shown             | Suspicion threshold       |
|----------------|------------------------|---------------------------|
| horse-normal.* | Demon hidden           | < 30% (PORTRAIT_THRESHOLDS.semi)   |
| horse-semi.*   | Demon peeking          | 30–64% (between semi and demon)    |
| horse-demon.*  | Demon fully visible    | ≥ 65% (PORTRAIT_THRESHOLDS.demon)  |

Thresholds are set in `js/state.js` → `PORTRAIT_THRESHOLDS`.

In `index.html`, find the three `<img>` tags inside `#portrait-horse-half` and set the `src`:

```html
<img class="portrait-img active" id="horse-normal" src="assets/portraits/horse-normal.png" alt="">
<img class="portrait-img"        id="horse-semi"   src="assets/portraits/horse-semi.png"   alt="">
<img class="portrait-img"        id="horse-demon"  src="assets/portraits/horse-demon.png"  alt="">
```

## NPC portrait

Currently shared across all NPCs. To use per-NPC images, add a `portrait`
field to each entry in `NPC_ROSTER` in `js/data.js` and update the
`npc-portrait` `<img>` `src` inside `startNPC()` in `js/game.js`.

```html
<img class="portrait-img active" id="portrait-npc" src="assets/portraits/npc-wanderer.png" alt="">
```

## Recommended image specs

- Aspect ratio: portrait (2:3 or 3:4)
- Object position: top-center (heads/faces should be near the top)
- The CSS applies `sepia(0.15) contrast(1.05)` — adjust in `game.css` if needed
- A bottom vignette fades into the panel background automatically
