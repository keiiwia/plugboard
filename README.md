# Demon Horse

A browser-based dialogue game where you are a demon possessing a horse, trying to pass as human in conversations with suspicious NPCs. Physical controller support via Web Serial API (Arduino plugboard).

## Structure

```
demon-horse/
├── index.html              — markup only, no inline scripts or styles
├── css/
│   ├── base.css            — design tokens, reset, textures, shared socket component
│   ├── screens.css         — title, onboarding, interstitial, end screens
│   └── game.css            — game layout, plugboard, portraits, dialogue
├── js/
│   ├── data.js             — word sets, word tags, NPC roster (edit game content here)
│   ├── state.js            — all mutable state + tunable constants
│   ├── board.js            — plugboard build, socket interaction, cable drawing
│   ├── serial.js           — Web Serial API (Chrome/Edge, optional)
│   ├── onboarding.js       — onboarding steps and demo board
│   └── game.js             — game loop, scoring, timer, health, portrait, end states
└── assets/
    └── portraits/
        └── README.md       — instructions for adding portrait images
```

## Running locally

No build step required. Serve from any static file server:

```bash
npx serve .
# or
python3 -m http.server
```

Then open `http://localhost:3000` (or whatever port) in Chrome.

> **Note:** Web Serial (Arduino controller) requires Chrome or Edge with the Serial API enabled. The game works fully without it — click sockets with the mouse.

## Adding portrait images

See `assets/portraits/README.md` for image specs and swap-in instructions.

## Tuning gameplay

All difficulty knobs are in `js/state.js`:

| Constant                | Default | Effect                                      |
|-------------------------|---------|---------------------------------------------|
| `SUSPICION_RESET_AMOUNT`| 30      | Suspicion dropped between NPCs              |
| `HEALTH_RESTORE_BASE`   | 35      | Health restored between NPCs                |
| `HEALTH_DECAY_PER_NPC`  | 3       | How fast each reset shrinks per NPC cleared |
| `RESET_FLOOR`           | 10      | Minimum reset amount (never lower than this)|
| `HEALTH_DRAIN_NORMAL`   | 0.65    | Health lost per tick (not anchored)         |
| `HEALTH_DRAIN_CORPUS`   | 0.25    | Health lost per tick (anchored to CORPUS)   |
| `ROUND_TIMER_SECONDS`   | 30      | Seconds per round                           |
| `PORTRAIT_THRESHOLDS`   | 30/65   | Suspicion % to trigger semi/demon portrait  |

## Adding NPCs

Push a new object into `NPC_ROSTER` in `js/data.js`. The game loop cycles the roster indefinitely — no other changes needed.

Each NPC needs:
- `name` — displayed in the header and interstitial
- `intro` — one line shown on the interstitial screen
- `conversations` — array of 4 (or any number of) question objects

Each conversation needs:
- `npc` — the NPC's line of dialogue
- `goodTraits` — word tags that score well for this question
- `badTraits` — word tags that raise suspicion
- `reactions` — object with `great`, `okay`, `suspicious`, `veryBad` arrays of response strings

## Arduino (plugboard controller)

Wire 9x 3.5mm mono jacks to Arduino digital pins D2–D10. All sleeve lugs to GND. Use matrix scan with `INPUT_PULLUP`: drive each pin LOW in turn, scan others for LOW. Send `i>j\n` over serial at 9600 baud when two sockets are bridged by a patch cable.

The Web Serial button in the game status bar connects to the Arduino. Socket indices 0–8 map directly to the 3×3 grid (row-major, index 4 = center = CORPUS).
