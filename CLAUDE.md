# Madinati

A single-file web game for children aged 6-12. The player walks an avatar around a small town, learns Islamic basics, and earns coins and stars. The whole game is in `index.html` (HTML, CSS and JavaScript, no build step, no dependencies). Next to it, `manifest.webmanifest`, `sw.js` and `icons/` make it an installable app that works offline.

## Rules that must not change
- Clothing is modest only. Girls wear a jilbab and khimar, boys wear a thobe with a head covering. There is no other clothing option.
- Avatars have no faces by default. Parents can choose eyes, or eyes and a small smile, under Settings for parents on the Parents tab (`S.face`: `none`, `eyes`, `face`). Never add other facial detail, and never turn faces on by default.
- No music. Sound effects and the narrator are optional and **off by default** (Sound card on the Town tab). Effects are short single sounds, never melodies or jingles.
- The narrator (browser text-to-speech) speaks English only. It must never read Arabic script, or the transliteration of Qur'an, duas or dhikr, because a synthetic voice teaches the wrong pronunciation. `speakable()` strips Arabic script as a safety net, but callers must not pass these texts at all.
- No chat with strangers, no ads, no tracking. Progress is stored in `localStorage` only.
- Quiz and Arabic content must be reviewed by a teacher or scholar before children use it. Do not add content from memory without flagging it for review.

## How the file is organised (search for these comment banners)
- Data constants near the top of the script: `COLORS`, `SHOES`, `HAND`, `BACK`, `BADGE`, `TRIM`, `PATTERN`, `HATS`, `HLEN`, `GLOVES`, `VEIL`, `DECKS` (quiz decks), `SURAHS` (Arabic ayat for recitation and hifz), `DZIKIR`, `DUAS`, `WUDU_STEPS`, `PILLARS`, `LETTERS` (all 28), `ZONES` (the two districts and where the avatar stands at each place).
- `S`: saved game state (name, outfit choices, coins, stars, owned items, daily deeds, recitation counts, `gfx` graphics setting, `zone` current district, plus `hist`, `best`, `mem` and `since` for the parent view). Saved under the `madinati-v1` key. Old saves are migrated near where `S` is created.
- `avatar(s)`: draws the avatar as SVG from the state. Girl and boy are separate branches. With Detailed graphics it adds shading, folds and a ground shadow. `faceSvg` adds eyes or a simple face only when parents chose it; a niqab hides the mouth.
- Graphics: `GFX()` is true unless the player picked Simple on the Town tab. Every drawing function takes a `D` flag and adds extra layers (shading, windows, trees, lamps, moving clouds and water) on top of the simple shapes, so both modes share one set of art. Colours are CSS variables, so light and dark mode both work. Animations stop under `prefers-reduced-motion`.
- Wardrobe: `renderWardrobe`, `pick`, `buy`, `tryBar`. Tapping a locked item previews it in `trial` without charging. `OWN` maps each setting to its item list and ownership prefix.
- Town: `renderTown`, `goPlace`, `openPlace`. Each building opens a bottom sheet menu. Art is in `artOld` (Old Town: Masjid, Madrasa, Library, Garden of Adab, Sadaqah Market) and `artRiver` (Riverside Quarter: My Home, Wudu Fountain, Play Park, Pillars Hall, Date Orchard). The `gate` place in each district walks the avatar to the other one, and so do the district buttons above the map.
  - While walking, `#me` gets the `walk` class (plus `l`, `r` or `v` for the direction), so the avatar bobs and leans. `tapRing` draws a ring where the map was tapped.
  - `markPlaces` puts a gold dot beside each place that still pays a reward today, or a green tick when all of it is done. The dots sit in their own `.marks` layer so the pulse never moves a building's tap area.
  - `PAYS` lists, for each place, its menu items and the reward ids each item can pay. **When you add an activity, add its reward id to `PAYS`** and pass it to `menu`.
- Menus: `menu(title,items)` takes items of the form `[title, description, action, icon, reward ids]`. Icons are small SVGs in `IC`. `payBadge` shows a coin (reward waiting) or a tick (done today).
- Activities: `quiz`, `letterQuiz`, `orderSteps` (used by `orderGame`, `wuduGame`, `pillarsGame`), `market`, `dzikirCounter`, `hifzQuiz`, `reciteMenu`/`recite` (also practises duas), `memMenu`/`memCheck`, `duaCard`/`duaList`/`duaQuiz`, `matchGame` (letter memory pairs), `harvest` (tap the ripe dates), `mathQuiz` (sharing sums, made fresh each round).
- Sound: `sfx(name)` plays a Web Audio effect from `SFX`, and `say(...)` narrates through `speechSynthesis`. Both do nothing unless `S.sound` is `fx` (effects) or `all` (effects and narrator). `toast()` also narrates. `readBtn()` adds a Read aloud button when the narrator is on. `stopAudio()` stops narration and listening when a sheet opens or closes. Effects use `jit()` for a small random change in pitch and `bell()` for one struck bell (a single sound, not a tune). A reward plays one coin sound and one star sound, however many coins fly.
- Speech checking: `listen`, `micButton`, `grade`, `alignWords`, `errMsg`. `listen` does not open the microphone itself first, because on Android that can end recognition at once. It restarts sessions that Android ends early, gathers interim and final words, and finishes once every word is heard, after 2.5 seconds of silence, when the button is tapped again, or after 25 seconds. Error messages end with a small diagnostic line (code and session log) to help with bug reports. When recognition says not-allowed but `getUserMedia` works, the device has no working speech service (common on Huawei and Honor devices without Google services). The game then says the microphone check cannot run there, sets `S.noSR` so the recording screens show a note pointing to the listener check, and clears it the next time recognition works. `HUAWEI` is only a user-agent hint for the wording, because Chrome on Android often hides the maker. Uses the browser's Web Speech API with `ar-SA`. Words are compared after stripping diacritics, with a 75 percent pass mark. It cannot judge tajweed. A parent or teacher checkbox path always works as a fallback.
- Rewards: `reward(id,coins,stars)` pays once per activity per day. It also calls `track(id)`, which logs every finished activity, practice rounds included.
  - `flyReward` makes coins and stars fly from the last tap to the counters, which then count up. Daily deeds use it too.
  - `burst(el)` throws a few sparks around a right answer.
  - `starsHtml(n)` draws 0 to 3 stars on result cards: by score in quizzes, and by mistakes or turns in the order games, letter match and date harvest.
  - When a reward crosses a level (`lvlOf`: one level per 10 stars), `pendingLevel` is set. The level-up card (`showLevel`, `#lvl`) appears when the sheet closes, so it never interrupts an activity.
  - All of these are skipped under `prefers-reduced-motion` (`calm()`); the numbers then change at once.
- Back button: opening a sheet or the level-up card adds one history entry (`pushModal`), so the Android back button closes it instead of leaving the game. Closing it any other way removes the entry again (`popModal`).
- Parent view: the Parents tab, `renderParents`. Read only. It shows totals, the last 7 days, the prayers ticked in Daily deeds, Qur'an recitation and memory counts, quiz best and last scores, and duas practised. `S.hist` keeps one entry per day (finished activity ids with counts, and the deeds ticked) for 60 days. `S.best` holds quiz scores, `S.mem` holds from-memory counts and `S.since` is when history started. History only begins once a save has this version. A print button with `@media print` styles makes the printable progress sheet.
- `REVIEW.md` lists content added from general knowledge that still needs a teacher or scholar to check it. Matching `REVIEW:` comments mark it in the code.

## Installable app and offline play
- `manifest.webmanifest` and the icons in `icons/` let people install Madinati from the browser. `icons/icon.svg` is the source; the PNGs were rendered from it.
- `sw.js` is the service worker. The page is fetched network first (so updates arrive whenever the device is online) and served from the cache when offline. The page is fetched with `cache: 'no-cache'`, so the browser's own cache cannot hand back an old copy. Icons, the manifest and Google Fonts are cache first. Requests made with `cache: 'no-store'` skip the service worker. It registers only over http or https, never for a file opened from the device.
- The "new version is ready" bar (`#upd`) appears when a new service worker takes over, or when `checkVersion` finds a different `VERSION` in the page on the server. It checks when the app comes back to the screen, at most every 15 minutes. Update reloads the page.
- The Town tab shows an Install card when the browser offers installing (Android Chrome), or Add to Home Screen steps on iPhone and iPad. On iOS the home screen app keeps its own progress, separate from Safari.
- The microphone check still needs an internet connection.

## Browser support
- The iPhone 7 stops at iOS 15, so CSS must work in Safari 15. Do not use `color-mix()`, `:has()` or other features newer than Safari 15. Shades such as `--wall-dk` and `--good-bg` are fixed colour values, set separately for light and dark mode.

## Releasing
- Bump `VERSION` near the top of the script for every change that goes to `main`. It shows in the footer and at the end of every microphone error line, so a phone running a cached old copy is easy to spot.
- Also bump `CACHE` in `sw.js` when `sw.js` or the list of app files changes, so old caches are cleared.

## Known limits
- The microphone check needs a normal https page (or localhost). Chrome refuses it for a file opened from the device (`file://` or `content://`) and inside embedded frames. It also needs an internet connection.
- The `[hidden]{display:none!important}` rule is required. Without it the closed bottom sheet covers the whole screen.
- Fonts (Fredoka, Nunito, Amiri) come from Google Fonts. Offline, the page falls back to system fonts.

## Testing
`tests/smoke.js` clicks through both districts, the quizzes, dzikir counter, recitation and dua fallback, the order games, letter match, date harvest, the graphics switch, wardrobe try-on, daily deeds, the reward dots and menu badges, result stars, flying coins, the back button, the parent view and the sound settings (including that the narrator never speaks Arabic) in headless Chromium and reports page errors. Run it with `node tests/smoke.js $PWD/index.html` (needs Playwright). Set `SHOTS=<dir>` to choose where its screenshots are saved. `tests/pwa.js` serves the folder like GitHub Pages and checks the manifest and icons, offline play through the service worker, the faces setting, and that the CSS has no `color-mix()`: `node tests/pwa.js $PWD`. It also checks the new version bar. `tests/mic.js` tests the listening logic with a fake recogniser that behaves like Android Chrome: `node tests/mic.js $PWD/index.html`. It cannot replace testing on a real phone.

The smoke test closes the level-up card whenever it appears, because the card covers the page. `tests/perf.js` is a speed check with the CPU slowed 6 times, about an older Android phone: `node tests/perf.js $PWD/index.html`. It measures drawing the town, opening a quiz, and the frame rate while walking and during reward effects, in both graphics modes. Run it before and after graphics or animation work.

## Ideas not built yet
More surahs. Also the original idea of syncing progress between devices.
- Store apps for Google Play and the App Store, by wrapping the page with Capacitor. Speech recognition would then need a native plugin, because the in-app browser cannot do it.
- Make the microphone check work on Huawei and Honor devices, which have no Google speech service for Chrome to use (issue #5). The most promising route is an Arabic speech model running inside the page, perhaps only as a fallback when `S.noSR` is set. It needs a decision first, because it means a large one-time download and an outside library, which breaks the single-file design. A hosted speech service is ruled out, because children's voices must not leave the device.
