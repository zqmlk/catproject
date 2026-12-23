# Moonlit Snack Time

A pixel-art playground by Zishan. Feed **Albedo** the cat and **Barfi** the dog, dress them up, play six mini-games, or start a little *lafda* and see who gives chase.

[Play on art.zishan.cc](https://art.zishan.cc/) · [Run locally](#run-locally) · [Code map](#code-map) · [Contributor guide](#for-developers-and-ai-agents) · [Test checklist](#test-checklist) · [Deploy](#deploy-to-github-pages)

![Albedo and Barfi in the meadow on the Moonlit Snack Time home screen](./preview.png)

## Run locally

Clone the repository or extract the ZIP. In the directory containing `index.html`, start a static server. With Python 3 installed, run

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open <http://127.0.0.1:8000/>. Stop the server with **Ctrl+C**. On Windows, `py -m http.server 8000 --bind 127.0.0.1` also works with the Python launcher.

The site uses HTML, CSS, vanilla JavaScript, Canvas 2D and Web Audio. Any static server works. There is no build step, package installation, API key or backend. Use localhost or HTTPS to exercise the service worker. Opening the file directly skips offline installation.

## How to play

Choose a pet, then move the mouse, tap or drag to guide the treat. Move it away after each bite to offer another. Tap the pet to cuddle. In free play, leave the scene idle for about 18 seconds to watch both pets settle down together.

| Control | Action |
| --- | --- |
| Arrow keys | Move the target in feeding and star-catching modes |
| Space | Cuddle in free play or Zen when a button does not have focus |
| Escape | Close a dialog or return home from a game |
| **My pal** | Check friendship, preview accessories, save an outfit or switch pets |
| **Achievements** | See earned badges, open the wardrobe or create a postcard |
| **Settings** | Adjust text size, sky, weather, season, music and motion |
| Speaker | Enable or mute all sound, including effects and ambience |

Use a pointer or touchscreen for spatial actions such as choosing a bush and tapping to dash.

### Games and scoring

| Games menu | Internal ID | Goal | Scoring |
| --- | --- | --- | --- |
| Snack Rush | `rush` | Feed one pet for 30 seconds | 1 per bite |
| Catch the Stars | `stars` | Guide your pet into falling stars for 30 seconds | 1 per catch |
| Hide and Seek | `hide` | Find the hidden pet five times within 30 seconds | Remaining seconds rounded up per find, −2 per miss |
| Good Boy | `tricks` | Match five of Barfi’s commands within 30 seconds | +2 for a match, −1 for a wrong command |
| Double Trouble | `duo` | Alternate between pets for 45 seconds | 1 per bite |
| Zen Mode | `zen` | Relax and feed either pet | Untimed, no score |

Scores stay at or above zero. Finishing a scored round records a personal best if it beats the previous one. **End game** exits early without recording the round. Zen still allows friendship progress.

### Friendship and growth

Treats, successful cuddles and correct tricks earn friendship points. Each pet starts at level 1 and gains a level every six points. The collar is available immediately. The bow, shades and hat unlock at levels 2, 3 and 4. At level 5, tap twice for a high five.

Keep bites less than six seconds apart. Every third bite increases size until the fourth growth step at 12 treats. This unlocks **Chonk Mode** in **My pal**. Size fades over time, while the unlock persists.

### Lafda Kara Do

Start a chase from the home screen or **Lafda** in the pet menu. Either pet can chase first. Tap the play area for a short dash. **Mummy Aa Gayi** interrupts the chase, **Again** starts a fresh round and **Bas Karo** returns to free play. An uninterrupted round ends with a nap after four to seven catches.

<details>
<summary>Hidden interactions and achievements</summary>

- Tap the constellation, tap the sun or moon five times in quick succession, or catch a shooting star with motion enabled. Submit a wish to earn its badge.
- Other badges cover rapid feeding, 100 fish for Albedo, 10 lafdas, playing between midnight and 1 am, a shared nap, 30 minutes of active play and finishing all five scored games.
- Search for `const badges` for the display text and `award(` for the trigger conditions. The game records each badge once.

</details>

## Code map

The files in this distribution are ready to serve. **Edit `index.html` directly** for game changes. The CSS, font, sprite data, markup and game script are all inline. Search for the function names below without parentheses to find definitions with parameters. The embedded font occupies one very long line.

| File | Responsibility |
| --- | --- |
| [index.html](./index.html) | Page, game loop, art, input, sound, menus, saves and original inline SVG moon favicon |
| [manifest.webmanifest](./manifest.webmanifest) | Install name, standalone display, colours, relative start URL, scope and icons |
| [sw.js](./sw.js) | Offline installation, cache updates and request handling |
| [icon-192.png](./icon-192.png), [icon-512.png](./icon-512.png) | Install icons using the original moon artwork. The smaller file also serves as the Apple touch icon |
| [preview.png](./preview.png) | Static 1200 × 630 social preview and README image |

### Where to edit in index.html

| Task | Search for | What to follow |
| --- | --- | --- |
| Change layout or text | `:root`, `@media`, `.large`, `#guide`, `#dock` | CSS controls responsive sizing. `layout()` rebuilds available controls for each mode |
| Change pixel art | `PAL`, `sprite()`, `portraitSet()`, `icons`, `petArt()` | Character grids become canvases. `drawPet()` adds poses, shadows and captions |
| Change scenery | `localSky()`, `selectedSky()`, `world()`, `background()` | Select the palette, prepare landscape layers, then draw animated details |
| Tune sound | `unlock()`, `note()`, `sfx()`, `music()` | A user gesture enables Web Audio. Oscillators and generated noise provide sound |
| Change progression | `basePet`, `initial`, `love()`, `feed()`, `cuddle()`, `wardrobe()` | Keep rewards, level messages and outfit locks consistent |
| Change a game | `modes`, `setMode()`, `play()`, `seek()`, `doTrick()`, `finish()` | Follow setup, input, frame updates, scoring and results together |
| Tune the chase | `fightFrame()`, `startLeg()`, `escapePoint()`, `advanceChase()`, `tussle()` | Adjust movement, collision and role changes independently |
| Change input | `getPoint()`, `hit()`, `aim()`, `pointerdown`, `keyboard()` | Convert browser coordinates to game coordinates before testing a hit |
| Change UI or sharing | `panel()`, `updateHUD()`, `updateHint()`, `paintCaptions()`, `makeCard()`, `postcard()` | Dialogs, status labels and speech use DOM elements. Postcards use a separate canvas |

### Runtime and rendering

1. The script reads saved preferences, creates both pets, wires event handlers, then calls `setType()`, `soundLabel()`, `layout()` and `resize()`. It starts one `requestAnimationFrame(tick)` loop.
2. `setMode()` resets round state, sets the active pet and refreshes controls and geometry. The top-level modes are `home`, `play`, `fight` and the six Games IDs. `phase` tracks the chase separately.
3. `tick()` caps each simulation step at 80 ms. Hidden tabs and open dialogs pause gameplay. The loop draws scenery, runs the active mode, paints effects and captions, then checks for a finished round.
4. `W` and `H` describe the logical scene. `S` relates it to the displayed canvas. On desktop, scenery has a separate pixel grid. Pet pixels use `max(2, floor(min(width, height) / 180))` in CSS pixels. Mobile uses its own scaling. Keep pointer hit tests, sprite positions and DOM labels aligned when changing either path.

### How the chase works

`fight` moves from `intro` to `chase` and then `peace`. An interruption enters `stop`. Each chase leg tracks two independent positions and velocities. The runner samples escape routes. The pursuer follows a short trail of earlier positions, accelerates to close the gap and gains ground as the runner tires.

Movement advances in steps of at most 1/60 second. A dash lasts 0.75 seconds. A distance check scaled to the sprites triggers a catch and places the dust effect at contact. After a catch, roles can swap. The same pet normally pursues for at most two consecutive legs. Resizing during a chase restarts the current leg with the same pursuer.

### Time and scenery

**Settings → Sky → Local time** uses the browser’s local clock on the home screen and in play. The settings panel shows the time, time zone and active sky. Manual sky choices persist across reloads.

| Local time | Automatic sky |
| --- | --- |
| 05:00–07:59 | Dawn |
| 08:00–16:59 | Day |
| 17:00–19:59 | Twilight |
| 20:00–04:59 | Night |

The loop checks for a sky change each minute. Calendar seasons follow Northern Hemisphere months. Changing weather uses a repeating two-minute schedule during play and defaults to clear on the home screen. The game needs no location permission or weather service.

## Saves and privacy

`save()` serializes `prefs` as JSON under **`moonlit.v2`** in `localStorage`. Progress belongs to the current browser profile and origin. The custom domain, a GitHub Pages hostname and localhost each have separate saves. If storage is unavailable, play continues for the session.

| Saved fields | Meaning |
| --- | --- |
| `cat`, `dog` | Each holds `wear`, `eaten`, `love` and `mood`. Level is calculated from `love` |
| `last`, `chonk`, `lafda`, `seconds`, `seen` | Last pet, size unlock, chase count, active play seconds and last save timestamp in milliseconds |
| `best`, `awards` | Best scores keyed by game ID and an ordered list of earned badge IDs |
| `sound`, `music`, `light`, `weather`, `season`, `reduce`, `textSize` | Audio, scene and accessibility preferences |

Positions, current size, chase paths and unfinished rounds are temporary. Older custom names are ignored. The wish dialog clears the entered text and records only the achievement. Postcards are generated locally. **Share** uses the platform share sheet where available, with a clipboard fallback for the stats and link. **Download image** saves a PNG.

## For developers and AI agents

Start with the relevant row in the [code map](#code-map). Reproduce the behaviour locally, make a focused edit, then run the applicable checks below. In a pull request, describe the visible change, the checks run and any remaining uncertainty.

- **Protect existing saves.** The loader merges defaults only at the top level. When adding a nested field, merge defaults into each existing pet record and test an older save. Keep persisted IDs stable or migrate them. Use a separate browser profile for fresh-save tests.
- **Preserve the game’s identity.** Keep Albedo and Barfi’s names, original sprite proportions, moon favicon and Hindi labels unless the requested change concerns them. Check large text and reduced motion as well as the defaults.
- **Adding a game?** Register its ID in `modes`, set its timer in `setMode()`, handle controls and hints, and connect the frame logic. Review the timed finish condition, best scores and the five-game threshold for `champion`. Zen is explicitly exempt from timed completion.
- **Adding an asset?** Use a relative URL so project subpaths work. Include offline dependencies in the `files` array in `sw.js`. Change the cache version suffix when cached assets change. Keep the scope-specific prefix.
- **Keep changes reviewable.** Avoid reformatting the entire HTML file or rewriting embedded font data for a small change. Preserve the Nunito copyright and SIL Open Font License text inside the stylesheet.

## Test checklist

This distribution includes a manual checklist. Run it from a local HTTP server with the browser console open. Try desktop at 1366 × 768, portrait at 390 × 844 and landscape at 844 × 390. A 320 × 568 viewport helps catch text overflow.

- [ ] Select both pets, feed, cuddle, save an accessory and reload. Check that the outfit and friendship persist.
- [ ] Check Standard and Large text, keyboard focus, touch input, reduced motion, sound and mute. Rotate during play and check that the pet remains reachable.
- [ ] Finish each scored game. Check the result and best score after reload. Leave Zen open for over 30 seconds and confirm it stays untimed.
- [ ] Run several lafdas. Look for varied spacing, both pursuit roles, dashes and contact-based catches. Try **Mummy Aa Gayi**, **Again**, **Bas Karo** and a natural ending.
- [ ] Compare the home and play skies with the local time shown in Settings. Select Night, reload, then return to Local time. Check the sun or moon stays visible on mobile.
- [ ] Download a postcard. Confirm both pets and the displayed stats match the save.
- [ ] Load online, wait for the service worker to activate, then reload offline. Select a pet and play. Restore networking and check for console errors.

For a read-only check of the running game, use the browser console after the page loads.

```js
console.table({
  mode, phase, sky: palette, weather, season,
  pet: nameOf(pet),
  level: level(pet),
  saved: Boolean(localStorage.getItem('moonlit.v2')),
  offlineControl: Boolean(navigator.serviceWorker?.controller)
})
```

A controller indicates that a worker manages the page. The offline reload verifies that its cached files actually work.


### Offline updates and troubleshooting

The service worker precaches the page, manifest and both icons. It tries the network first for those files and falls back to cache on network failure. It maps the scope root to `index.html`. Activation removes older caches under the same game scope. The README and social preview are outside this cache.

| Symptom | First check |
| --- | --- |
| Old game still appears | Confirm the deployed branch and folder. In browser developer tools, inspect **Application → Service Workers**, update the worker and reload online. Avoid clearing site data, which also removes progress |
| Sky looks wrong at noon | Check the browser clock and **Settings → Sky**. A manual selection overrides Local time |
| Offline reload fails | Check HTTPS or localhost, worker scope and each precached URL. One missing icon can prevent installation |
| Progress appears missing | Compare protocol, hostname, port and browser profile. Check storage permissions before changing any data |
| Sound is silent | Enable the speaker after a user gesture. The Music setting controls background music separately |

## Credits

Created by **Zishan**. The embedded [Nunito](https://github.com/googlefonts/nunito) typeface is distributed under the SIL Open Font License 1.1. That license covers the font. This distribution does not specify a separate license for the game code or artwork.
