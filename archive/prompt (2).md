# Project Master Spec: 《回廊七日 · SEVENFOLD CORRIDOR》

> 1999 Showa Seaside Onsen Ryokan "Shiomi-so" × Architectural Tracing-Paper & Film-Watercolor Aesthetic  
> Continuous Multi-Sheet Riemann Surface Exploration & Homotopy Memory Puzzle (IGF Design / Grand Prize Track)

---

## 1. Concept, Mood & Narrative Framing

* **Genre**: Top-down 2D architectural exploration & knowledge-lock spatial puzzle (in the lineage of *Outer Wilds*, *Antichamber*, and *Tunic*), driven by **exact continuous Riemann surface multi-sheet geometry**.
* **Setting & Story (1999 Showa Seaside Melancholy — Zero Fantasy/Sci-Fi Tropes)**:
  * On the final evening of August 1999, **潮見莊 (Shiomi-so)**—a fifty-year-old wooden seaside onsen ryokan perched above the Sea of Japan—is scheduled for demolition at dawn.
  * You play as a young architectural surveyor commissioned to draft one last commemorative floorplan. Yet inside the empty corridors, your measuring tape fails: walking clockwise around the uncrossable **Stone Courtyard Well** without ever touching stairs or portals seamlessly folds you into the **exact same floorplan ten years earlier** (1989 monsoon rain instead of 1999 summer dusk), where warped shoji doors slide smoothly again and forgotten letters still lie on dry tatami.
  * Across four interconnected wings, you reunite lost keys, festival wooden tags, and unspoken promises folded across fifty years of memory—finally spiraling all the way back to the **1949 Founding Dawn** when the first hinoki cypress pillar was raised on the cliff.
* **Art Direction (Strictly Independent Architectural Drafting × Film Photography)**:
  * **Surface**: Warm cream architectural tracing paper (`#f4efe4` / `#e8e0cf`), fine millimeter drafting grid, sumi ink structural walls (`#2c3135`), hinoki floorboards, woven tatami mats with cloth borders (`畳縁`), raked Karesansui white-gravel courtyards, and vermilion survey chop stamps (`#c44a3d`).
  * **Dynamic Era Film-Color Grading**: Smoothly interpolate paper tint RGB (`curPaperRgb`) and subtle atmospheric washes/weather whenever a branch cut is crossed:
    * `1999 暮夏黃昏`: Warm apricot-amber dusk wash + drifting golden dust motes.
    * `1989 梅雨午後` / `1999 秋前驟雨`: Cool rain-indigo tint + slanted monsoon rain streaks.
    * `1979 盛夏祭典` / `1979 夏夜驟雨`: Twilight plum tint + gently swaying glowing crimson paper festival lanterns.
    * `1969 海風暖秋`: Warm amber-ochre breeze + drifting autumn leaves.
    * `1949 創館清晨`: Luminous sea-mist jade-white dawn + shimmering hand-drawn Sea of Japan waves outside the east veranda.
  * **Typography**: `Noto Serif TC` + `LXGW WenKai TC` for poetic Japanese-Sinosphere ryokan prose, `IBM Plex Mono` for architectural scale bars & years, and `Cormorant Garamond` italic for English subtitles.
* **Zero-Jargon Rule**:
  * **NEVER** display mathematical terms (`Riemann Surface`, `Branch Cut`, `Homotopy`, `ln z`, `z^{1/n}`) on the HUD, hints, or room labels. Refer to everything through architectural & memory phrasing (**摺頁測繪儀**, **年份紙頁**, **無聲翻折**, **古井／石燈籠／老掛鐘／檜木主柱**).
  * Hide brief, warm explanations of 2-sheet ($z^{1/2}$), 3-sheet ($z^{1/3}$), multi-branch-point homotopy, and infinite logarithmic spiral ($\ln z$) surfaces exclusively inside the collectible **《測繪員的幾何附錄》** modal.

---

## 2. Exact Continuous Riemann Surface Branch-Cut Engine

### 2.1 Branch-Cut Ray Crossing (`checkBranchCutCrossings`)
* Each wing defines one or more uncrossable **Architectural Branch Points** (`branchPoints: [{ id, kind, label, x, y, cutAngle, cutLen }]`), encased inside raked Karesansui courtyards so the player can never stand directly on the singularity $(x_b, y_b)$.
* On every physics substep from $(x_0, y_0)$ to $(x_1, y_1)$, rotate both relative vectors by $-\text{cutAngle}$ so the branch cut lies along the positive X-axis ($u_x > 0, u_y = 0$):
  * Crossing from $u_{y0} \le 0$ to $u_{y1} > 0$ with intersection $x_{\text{cross}} > 0$ yields $\Delta = +1$ (**clockwise loop**).
  * Crossing from $u_{y0} > 0$ to $u_{y1} \le 0$ with intersection $x_{\text{cross}} > 0$ yields $\Delta = -1$ (**counter-clockwise loop**).
* Update discrete sheet state `sheet = { b0, b1 }` according to the wing's Riemann surface topology:
  1. **`cycle2` ($z^{1/2}$ Double Sheet)**: `b0 = (b0 + delta) mod 2` (`1999 Dusk ↔ 1989 Rain`).
  2. **`cycle3` ($z^{1/3}$ Triple Sheet)**: `b0 = (b0 + delta) mod 3` (`1999 Dusk → 1989 Rain → 1979 Festival → 1999`).
  3. **`dual2x2` (Two Independent Branch Points, $\mathbb{Z}_2 \times \mathbb{Z}_2$)**: West Courtyard Well toggles `b0` (Year: `1999 ↔ 1979`); East Grandfather Clock toggles `b1` (Weather: `Clear ↔ Rain`). Looping one, the other, or both accesses 4 distinct memory sheets!
  4. **`log_spiral` ($\ln z$ Logarithmic Spiral)**: Clamped unbounded spiral `b0 = clamp(b0 + delta, 0, 4)` (`1999 → 1989 → 1979 → 1969 → 1949 Founding Dawn`)—never wraps back to 1999 unless you retrace counter-clockwise!
* **Visual & Audio Feedback (NO Arcade Portals!)**:
  * Render each branch cut only as a whisper-thin architectural paper-fold shadow crease and faint dashed hairline along the floorboards.
  * Crossing triggers a gentle tracing-paper rustle, an era-keyed Japanese pentatonic chord, a brief soft paper-light shimmer, a subtle expanding ink ripple, and smooth paper-tint blending.

### 2.2 Zero-Clipping Architecture & Movement
* **Invariant Load-Bearing Skeleton**: Outer walls, courtyard enclosures, and room partition walls are identical across all folded sheets of a wing, guaranteeing that crossing a branch cut can **never** embed the player inside a wall.
* **Era-Dependent Sliding Shoji Doors (`doors`)**: Positioned strictly away from branch cuts; open cleanly on their target year/weather sheet and block smoothly with a helpful narrative toast on closed sheets.
* **Smooth Circle-vs-AABB Collision (`resolveCircleRect`)** with full multi-modal input:
  * Keyboard (`WASD` / Arrow keys, `R` reset wing, `M` mute, `Esc` close modals).
  * **Click / Tap / Drag-to-Walk** directly on the architectural floorplan (with auto-clear stuck-wall guard so clicking into a wall never stalls footsteps).
  * Optional toggleable on-screen D-pad for mobile/touch play.

---

## 3. Four Handcrafted Architectural Wings (`WINGS`)

1. **第一幕・中庭古井 (`cycle2`)**:
   * Room 204's warped hinoki shoji door is jammed in `1999 Dusk`. Walk clockwise around the mossy Stone Courtyard Well into `1989 Monsoon Rain` to enter Room 204, collect **【古井銅鑰】**, and loop back to `1999` to unlock the East Entrance.
2. **第二幕・三世迴廊 (`cycle3`)**:
   * Loop around the Karesansui Stone Lantern across `1999 → 1989 → 1979`. Visit the South Linen Room in `1989` for **【漆盒發條鑰】**, loop onward to `1979 Festival` to unlock the lacquer box in the North Tea Room for **【祭典木札】**, then take one more clockwise loop naturally back into `1999` to open the East Corridor.
3. **第三幕・雙核大廳 (`dual2x2`)**:
   * Dual branch-point hall: West Well toggles Year (`1999 ↔ 1979`), East Pendulum Clock toggles Weather (`Clear ↔ Rain`). Loop around only the Clock into `1999 Rain` to enter the SW Umbrella Alcove for **【四碼銅片】**; cross under the West Well into `1979 Rain` to unlock the SE Manager's Cabinet for **【館長總鑰】**; sweep under both to return to `1999 Clear` and exit North.
4. **第四幕・海風無盡長廊 (`log_spiral`)**:
   * Panoramic Sea of Japan veranda on the east edge. Loop clockwise four times around the Founding Hinoki Cypress Pillar (`1999 → 1989 → 1979 → 1969 → 1949 Founding Dawn`), reading five decades of corridor memories, pick up **【創館檜木名牌】** in the 1949 study, and step onto the seaside terrace to gently close the survey.

---

## 4. Live Isometric "摺頁測繪儀" & Cross-Browser Engineering Standards

* **Live Stacked-Paper Diagram (`renderIsometricSheetWidget`)**:
  * Anchored cleanly in the bottom-right corner of the architectural blueprint canvas.
  * For `cycle2`, `cycle3`, and `log_spiral`, draws isometric translucent stacked tracing-paper sheets pierced by a vertical crimson spiral pin, highlighting the player's active year sheet.
  * For `dual2x2`, draws a crisp `2×2` quadrant diagram (`99晴 / 99雨 / 79晴 / 79雨`).
* **Cross-Browser & WebView Reliability Checklist**:
  * **NEVER** call native `ctx.roundRect(...)` directly—always route through a custom `drawRoundRect(ctx, x, y, w, h, r)` Bezier/quadratic path helper so older Safari/WebView/preview iframes never throw `TypeError`.
  * Include inline CSS fallbacks (`.hidden { display: none !important; }`, flex `min-height: 0` on `<main>`, explicit `#blueprintFrame` full dimensions) so modals and canvas sizing stay intact even if Tailwind CDN loads slowly.
  * Attach a `ResizeObserver` to `#blueprintFrame` plus dimension drift detection in `loop()` and safe `document.readyState === 'complete'` initialization wrapped in `try/catch`.

---

## 5. Procedural Showa Seaside Soundscape (`RyokanAudio`)

* Synthesized purely via Web Audio API (zero external audio URLs):
  * Alternating hollow hinoki-wood corridor footsteps (`playWoodStep`).
  * Bandpass-filtered tracing-paper fold rustle layered with era-colored pentatonic chords on sheet transitions (`playSheetTurn`).
  * Soft wooden slide-door thud (`playLocked`), delicate memory-letter chime (`playMemoryWhisper`), brass key pickup harmonic (`playPickup`), and resonant seaside completion chord (`playWingComplete`).

---

## 6. Recommended Commercial / IGF Expansion Roadmap (External IDE)

1. **Modular TypeScript Architecture (Vite + Canvas/WebGL)**:
   * Extract into `src/topology/riemannEngine.ts`, `src/sim/collision.ts`, `src/render/architecturalDrafting.ts`, `src/render/eraAtmosphere.ts`, `src/audio/ryokanSoundscape.ts`, and `src/data/wings.ts`.
   * Add automated homotopy-path unit tests verifying every wing's solvability and zero door-trapping invariants.
2. **Chapter 5 & 6 — Non-Abelian Monodromy & Interactive Architectural Drafting**:
   * **第五幕・非交換迴廊（雙核順逆異果）**: Introduce a true non-Abelian $S_3$ 3-sheet branch pair where looping *Well then Clock* yields a different room than looping *Clock then Well*!
   * **手繪測繪筆記系統**: Let players sketch charcoal pencil annotations directly onto each year's tracing-paper layer and toggle translucent onion-skin overlays of previous decades to compare door positions and hidden clues.
3. **Audio & Atmospheric Polish**:
   * Layer gentle generative ocean surf, distant Showa ferry foghorns, rhythmic rain-on-eaves ambience, and mechanical grandfather clock ticks that crossfade smoothly as you cross each silent floor fold.