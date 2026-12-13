# Asset contract (two-chat mode)

**Owner: the PRIMARY chat.** The orchestrator builds to it; change requests come to the primary in one sentence.

Every asset is a plain script (no import/export) defining one global, loaded from `assets.js`. The game calls it only via `asset('NAME', 'fn', ...)`; missing or throwing = placeholder. Every call below must exist from v0.

## Game facts (3D, switched at 26:00)

- **three.js via the world3d pack (`W3`)** + clay3d (`CLAY`) like SWINGSHOT. Look: `W3.look('clay')` + `W3.lit()`, glossy candy/toy materials.
- **World (3D units):** the tree is a vertical plane at z = 0. x across [-8, 8], y UP from 0 (ground) to 104 (canopy top / sky burst). Anchors (leaves) sit at z = 0. Zones: trunk y 0-34, branches 34-70 (birds), canopy 70-104 (flytraps), sky above 104 = win.
- **Camera:** perspective, in front of the tree (+z), angled 3/4 (yaw ~0.3) and a little below, following the leader's height; both chameleons in one scene.
- **Chameleon:** ~1.2 units nose to tail, faces +x at rotation.y = 0 (game sets `g.rotation.y` for dir); body pivot at its centre. Two players: k = 0 (P1 green), k = 1 (CPU / P2 pink).
- **Budget:** chameleon <= 20k tris, whole scene <= 300k.

## Assets

| Global | File | Calls (all must exist from v0) | Notes |
|---|---|---|---|
| `CHAM` | cham.js | `build(W3, CLAY, k) → Group` · `pose(g, { t, state, dir, ang, speed, glow, cause, tongue })` | state: 'idle','swing','fly','dead'; ang = swing angle rad (0 = hanging under the anchor); speed 0..1; glow = chain bonus; cause 'fall','trap','bird' when dead; tongue = {x, y, z} local-space mouth-to-anchor vector or null (draw the tongue yourself, or return false and the game draws a pink tube) |
| `WORLD` | world.js | `build(W3, CLAY, { top: 104 }) → Group` (trunk, bark, branches, canopy dressing, sky) · `anchor(W3, CLAY) → Group` (a grabbable leaf/knob, ~0.6 units) · `bird(W3, CLAY) → Group` · `trap(W3, CLAY) → Group` (venus flytrap) · `bug(W3, CLAY) → Group` · `pose(g, kind, { t, open, grabbed, dir })` · `update(t, camY)` | kind: 'anchor','bird','trap','bug'. Game positions every Group; WORLD only animates it. |
| `MUSIC` | music.js | `init(ctx, dest, { muted })` · `start(seed)` · `stop()` · `intensity(0..1)` · `sfx.<name>()` | sfx: thwip, grab, bonk, fling, chain, bug, squawk, chomp, fall, win, lose, countdown |
| `UI` | ui.js + ui.css | reads `window.__game`; needs `THEME.customUI = true` | home (name "Tongue Twister", two chameleons, Play vs CPU), death card, WIN, LOSE |

## Actions the game sends

| Asset | Action | When | Params |
|---|---|---|---|
| UI | `window.__game.death` | each death | `{ cause: 'fall'|'trap'|'bird', lives, t }` |
| UI | `window.__game.result` | round end | `{ win, why: 'sky'|'higher'|'out', me, them }` |
