# Asset contract (two-chat mode)

**Owner: the PRIMARY chat.** The orchestrator builds to it; change requests come to the primary in one sentence.

Every asset is a plain script (no import/export) defining one global, loaded from `assets.js`. The game calls it only via `asset('NAME', 'fn', ...)`; missing or throwing = placeholder. Every call below must exist from v0.

## Game facts

- **2D canvas**, portrait phone (390x844 reference). Layout unit `U = min(W/80, H/100)` (about 4.9 px on a phone). Draw with the global `ctx` (CanvasRenderingContext2D); the game has already translated to the world camera, so draw at the screen x, y you're given.
- **World:** x in [-40, 40] U across, y grows UPWARD in the world, but every draw call gets SCREEN coords (sx, sy in px) and a size in px.
- **Chameleon:** body ~6 U long (~30 px). `dir` = +1 facing right, -1 left. `ang` = swing angle in radians (0 = hanging straight down from the tongue).
- **Ghost:** the opponent is drawn with `ctx.globalAlpha = 0.45` already set; don't reset alpha.

## Assets

| Global | File | Calls (all must exist from v0) | Notes |
|---|---|---|---|
| `CHAM` | cham.js | `draw(sx, sy, size, { k, dir, ang, state, t, glow, tongueTo })` | k = colour index 0..5; `CHAM.cols[k]` hex; state: 'idle','swing','fly','dead'; glow = chain bonus on (orange aura); tongueTo = [sx, sy] or null (draw the tongue from mouth to there); speed 0..1; cause 'fall'|'trap'|'bird' when state is 'dead' |
| `WORLD` | world.js | `backdrop(camY, zone, t)` · `leaf(sx, sy, size, { t, grabbed })` · `bird(sx, sy, size, { t, dir })` · `trap(sx, sy, size, { t, open })` · `bug(sx, sy, size, { t })` · `flower(sx, sy, size, { t })` · `branch(x1, y1, x2, y2, w)` | zone 0 trunk, 1 branches, 2 canopy (fractional while blending); backdrop paints the full screen incl. the trunk |
| `MUSIC` | music.js | `init(ctx, dest, { muted })` · `start(seed)` · `stop()` · `intensity(0..1)` · `sfx.<name>()` | sfx: thwip, grab, fling, chain, bug, squawk, chomp, fall, win, lose, countdown |
| `UI` | ui.js + ui.css | reads `window.__game`; needs `THEME.customUI = true` | home, lobby (QR + 4-letter code), death card, WIN, LOSE |

## Actions the game sends

| Asset | Action | When | Params |
|---|---|---|---|
| UI | `window.__game.death` | on each death | `{ cause: 'fall'|'trap'|'bird', lives: 0..3, t }` |
| UI | `window.__game.result` | round end | `{ win: bool, why: 'flower'|'higher'|'out', me, them }` |
