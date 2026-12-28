# Madinati enhancement backlog

A list of ideas to review. Pick the items you want, cross out the ones you don't, and add notes. They are built in small batches, one pull request at a time.

**Built so far (first batch, version 2026-12-27.1):** G1, G6, V1, V2, V3, V4, X1, U1, U2, U3, I1 and F1. They are marked **Done** below.

**Second batch (version 2026-12-28.1): Phaser world and rooms.** The town map is now drawn with Phaser. The avatar walks along the roads, and faceless townsfolk, clouds and birds move. Every building has a room to walk into, so it is no longer only a menu. Each room has things to tap that start its activities, toys that react, and a floor to walk on. This covers G4 (townsfolk) and G5 (an inside view for each place), and goes further than G5. It also replaces "Everything stays in the single `index.html`" below: Phaser (about 1.1 MB, MIT licence) is kept in `vendor/` and saved for offline play.

**How to read it**
- **Effort:** S is a few hours, M is about a day, L is several days.
- **Priority:** P1 is the most value for the effort, P2 is worth doing, P3 is nice to have.
- **Rule** marks an item that touches one of the fixed rules in `CLAUDE.md`. Each one says how it stays inside the rule, or that it needs your decision.

Everything stays in the single `index.html`, works offline, works on Safari 15 (iPhone 7), and has both a Simple and a Detailed version. Motion stops when the device asks for reduced motion.

---

## 1. Graphics

| ID | Idea | Why | Effort | Priority |
|----|------|-----|--------|----------|
| G1 | **Done.** **Walking animation.** The avatar's robe sways and the body bobs while walking. The avatar turns to face the way it is going. | The avatar now slides across the map like a picture. Walking makes the town feel alive. | S | P1 |
| G2 | **The town grows with progress.** Each level (Seed to Garden) adds something to the map: flowers, then trees, lanterns, a fountain. Each well built at the Sadaqah Market appears beside the river. | The child can see their learning in the world. Stars become something they look at every day. | M | P1 |
| G3 | **Time of day from the device clock.** Dawn, day, sunset and night skies. At night there are stars and a crescent moon, lamps glow and windows light up. | Cheap to do with the existing colour variables, and it makes each visit look a bit different. | M | P2 |
| G4 | **Done** (second batch). **Townsfolk.** A few faceless, modestly dressed people walk the paths, feed birds or sit in the park. They follow the same face setting as the avatar. **Rule:** faces stay off by default, and the clothing rules apply to everyone. | A town with no one in it feels empty. | M | P2 |
| G5 | **Done another way** (second batch: a room for each place). **Picture headers for each place.** When a sheet opens, a small inside view is shown above the menu: prayer rows in the Masjid, shelves in the Library, the fountain taps at the Wudu Fountain. | Gives each place its own feel and makes the menus easier to tell apart. | M | P2 |
| G6 | **Done.** **Icons on activity buttons.** Every menu item gets a small drawn icon, such as beads for dzikir or a book for Qur'an questions. | Helps younger children who read slowly. | S | P1 |
| G7 | **Avatar idle motion.** Gentle breathing, and the khimar or ghutra moves slightly in the wind. The Wardrobe preview turns slowly. | Small touch, big feel. | S | P3 |
| G8 | **One joined map.** The two districts become one wide map that the child scrolls or drags, with the river and bridge in the middle. The district buttons stay as shortcuts. | A bigger world without a loading jump. It also makes room for new places later. | L | P3 |
| G9 | **Islamic calendar decorations.** Lanterns in Ramadan and bunting for the two Eids, worked out from the device's Hijri calendar. **Rule:** dates differ by country by a day or so, so parents can turn this off or shift it. Any text shown about the occasions goes to `REVIEW.md`. | Ties the game to the year the child is living. | M | P3 |

## 2. Visual effects (VFX)

| ID | Idea | Why | Effort | Priority |
|----|------|-----|--------|----------|
| V1 | **Done.** **Coins and stars fly to the counter.** When a reward is paid, coins arc from the result up to the coin counter in the header, and the number counts up. | The clearest "you earned this" moment in most games. Right now the number just changes. | S | P1 |
| V2 | **Done.** **Level-up celebration.** A full-screen moment with an eight-point star pattern that opens like a flower and confetti made of geometric shapes. The new level name is shown. **Rule:** no music, one short chime only. | Levels are a big deal for children, and now they pass without notice. | S | P1 |
| V3 | **Done.** **Better answer feedback.** The right answer pops and glows green. A wrong pick shakes gently (this exists) and dims. A sparkle runs along the progress line on the last question. | Clearer feedback helps learning. | S | P1 |
| V4 | **Done.** **Tap ripple on the map.** A soft ring where the child tapped, and the building lifts slightly when touched. | Shows the tap was heard, which matters on slow phones. | S | P1 |
| V5 | **Small world touches.** Dust puffs under the feet, ripples when the fountain is tapped, birds that fly off as the avatar walks past, falling leaves in the Garden of Adab, dates that wobble before you pick them. | Makes the world reward curiosity. Each one is small, and they can be built one at a time. | S each | P2 |
| V6 | **Smoother transitions.** The sheet slides and settles with a slight bounce. Changing district pans across the bridge instead of fading. | Feels more polished. | M | P2 |
| V7 | **The well being built.** When a donation completes a well, a short animation shows it rising and water appearing. | Makes giving feel meaningful, not just a number going down. | S | P2 |

## 3. Sound effects (SFX)

| ID | Idea | Why | Effort | Priority |
|----|------|-----|--------|----------|
| X1 | **Done.** **More varied effects.** Richer tones (two soft layers instead of one), a slight random change in pitch so the tenth coin does not sound like the first, and separate sounds for opening and closing a sheet, buying an item and levelling up. **Rule:** each stays one short sound, never a tune. | The current effects are simple single beeps and repeat a lot. | S | P1 |
| X2 | **Footsteps that match the ground.** Soft on grass, firmer on the stone path, a wooden knock on the bridge. | Small detail that makes walking feel real. | S | P2 |
| X3 | **Volume control.** One slider for effects and one for the narrator, under the Sound card. | Some phones are very loud. | S | P1 |
| X4 | **Narrator voice and speed.** Parents pick from the English voices the device has, and choose slow, normal or fast. **Rule:** English only, as now. | Device voices vary a lot. Slower speech helps 6 year olds. | S | P2 |
| X5 | **Vibration on Android.** A short buzz for right, wrong and coin. It follows the Sound setting, so it is off by default. iPhone Safari does not support it, so nothing happens there. | Good feedback for children who keep the sound off. | S | P2 |
| X6 | **Nature sounds (needs your decision).** A quiet background of birds, water at the fountain and wind in the palms, as a separate switch that is off by default. **Rule:** this is not music, but it is a constant sound, so I want your view first. | Makes the town feel calm and alive. | M | P3 |
| X7 | **Recorded sound effects (needs your decision).** Replace some synthesised sounds with short recorded ones, such as a real water splash or a coin clink, stored inside the file. **Rule:** adds file size, and the sounds must be free to use. One way to get them is the Higgsfield sound-effect tools connected to this session, which cost credits. | Recorded sounds can feel nicer than synthesised ones. | M | P3 |

## 4. Game mechanics

| ID | Idea | Why | Effort | Priority |
|----|------|-----|--------|----------|
| M1 | **Practice what you missed.** Quizzes, letters and dua checks remember which questions the child got wrong and show those more often, until they are right three times in a row. | The biggest learning gain on the list. Today each quiz picks five questions at random. | M | P1 |
| M2 | **Today's missions.** Three small goals each day, such as "visit the Masjid", "answer 5 Qur'an questions" and "give 5 coins". Finishing all three opens a bonus chest. | Gives each visit a purpose and steers children to places they skip. | M | P1 |
| M3 | **Sticker book.** Badges for milestones: all 28 letters matched, 10 duas practised, first well built, 7 days of deeds. It is shown on a page the child can flip through. | Long-term goals beyond the coins. | M | P2 |
| M4 | **Furnish My Home.** Spend coins on a prayer mat, a bookshelf, plants and lanterns, and place them in a room picture. | A second thing to spend coins on, which also keeps the Wardrobe from running out. | M-L | P2 |
| M5 | **Age setting.** Younger (6 to 8): fewer answer choices, picture answers where possible, shorter rounds. Older (9 to 12): timed bonus rounds and harder questions. Parents choose it. | One game for a wide age range. A 6 year old and a 12 year old need different things. | M | P2 |
| M6 | **New activities (content needs review).** For example: trace Arabic letters with a finger, dress the avatar for wudu step by step, a Masjid manners maze, and a "find the qibla" puzzle with a pretend compass. **Rule:** any new Islamic or Arabic content, such as letter stroke order, goes to `REVIEW.md` first. | More variety at each place. | M each | P2 |
| M7 | **A garden that grows from deeds.** Each deed ticked waters a plant in the Garden of Adab. After a week of care, it flowers. | Links Daily Deeds to the world, and gives a gentle reason to come back. | M | P3 |
| M8 | **Gentle streaks (needs your decision).** Show "3 days in a row" with a small reward. Missing a day never takes anything away. **Rule:** streaks can pressure children, so this stays kind or is left out. | Encourages a daily habit. | S | P3 |
| M9 | **Short stories (content needs review).** Illustrated stories of the prophets in the Library, one chapter at a time, with a few questions after each. **Rule:** heavy review by a teacher or scholar. | Stories are how children remember best. | L | P3 |
| M10 | **Balance check of coins and prices.** Count how many coins a child earns in a typical week against the Wardrobe and Market prices, then adjust so there is always something to save for. | Keeps the reward loop working as items are added. | S | P1 |

## 5. Ease of use (UX)

| ID | Idea | Why | Effort | Priority |
|----|------|-----|--------|----------|
| U1 | **Done.** **Show what's left today.** A small tick on buildings and menu items already done today, and a gentle glowing dot on places that still pay a reward. | Children (and parents) can see at once where to go next. Today you can only find out by trying. | S | P1 |
| U2 | **Done.** **The Android back button closes the sheet.** Today it leaves the game. | Children press back all the time. Losing the game is a real annoyance. | S | P1 |
| U3 | **Done.** **"New version ready" message.** When the service worker finds an update, show a small "Tap to update" bar. | You hit old cached copies more than once. This makes updates visible and one tap. | S | P1 |
| U4 | **First-time welcome.** Ask the child's name, girl or boy, then a pointer guides them to tap the Masjid. | The first minute decides whether a child keeps playing. | M | P1 |
| U5 | **Parent lock.** A simple grown-up question, such as "What is 7 + 8?", before the Parents tab and the settings. | Stops children turning settings on and off. Common in children's apps. | S | P1 |
| U6 | **Tablet and landscape layout.** On wide screens, show the map on the left and the activity on the right, instead of one narrow column. | You play on a Huawei tablet, where the game is now a strip in the middle. | M | P2 |
| U7 | **Move progress between devices.** Save progress to a file (or show it as a QR code) and load it on another device. Nothing goes to a server. **Rule:** fits "localStorage only". | Also fixes the iPhone problem where the home screen app keeps its own separate progress. A small first step towards the sync idea. | M | P2 |
| U8 | **Ask before buying.** "Buy the gold trim for 20 coins?" with Yes and No, and an undo for a few seconds. | Children tap fast and can spend coins by accident. | S | P2 |
| U9 | **Accessibility check.** Readable names for every map building for screen readers, a clear focus outline, a contrast check in dark mode, and a "larger text" option. | Good for all children, and needed for some. | S-M | P2 |
| U10 | **Brothers and sisters.** Several child profiles on one device, each with its own avatar and progress, chosen at the start. | Families share tablets. | M | P2 |

## 6. Look and layout (UI)

| ID | Idea | Why | Effort | Priority |
|----|------|-----|--------|----------|
| I1 | **Done.** **Results with 1 to 3 stars.** Each quiz ends on a result card with 1, 2 or 3 stars, the score, and "practise the ones you missed" (see M1). | Gives a target to beat, so children replay to improve. | S | P1 |
| I2 | **Tabs with icons.** The four tabs at the top (Town, Wardrobe, Daily deeds, Parents) get icons. On phones they move to a bar at the bottom where thumbs reach. | Easier for young readers and one-handed use. | S | P1 |
| I3 | **Highlight words while reciting.** During the microphone check, each Arabic word lights up as it is heard, and words that were missed stay marked afterwards. | Much clearer than the score alone, and it shows exactly which word to work on. | M | P1 |
| I4 | **A fresh, consistent style.** One set of button shapes, card shadows, spacing and an eight-point star pattern trim on headers. Colours stay as now in light and dark. **Rule:** no CSS newer than Safari 15. | The game grew feature by feature. A pass on looks makes it feel like one product. | M | P2 |
| I5 | **A better Wardrobe.** A large avatar preview at the top, items shown as pictures, a "new" badge on items just unlocked, and up to three saved outfits. | The Wardrobe is the main thing to spend coins on, so it deserves the most polish. | M | P2 |
| I6 | **Light and dark switch.** A choice of Automatic, Light or Dark. The styles for it already exist; only the switch is missing. | Some parents want light mode at night or the other way round. | S | P3 |
| I7 | **Level ring in the header.** A small ring around the star counter fills up towards the next level. | Progress is visible on every screen, not only on the Town tab. | S | P3 |

## 7. Under the hood

| ID | Idea | Why | Effort | Priority |
|----|------|-----|--------|----------|
| F1 | **Done.** **Speed check on slow devices.** Measure frame rate and load time on a low-end Android setting and on Safari, then fix the worst spots (for example, drawing repeated trees once and reusing them). | More animation (G1, V1-V7) costs speed. The iPhone 7 and older tablets need to stay smooth. | S | P1 |
| F2 | **Screenshot tests.** Save reference screenshots of the town, Wardrobe and a quiz, and flag when a change alters them by mistake. | Graphics work breaks things in ways the current tests do not notice. | S | P2 |

---

## Items that need your decision first

- **X6 Nature sounds** and **X7 recorded sounds**: fine under the "no music" rule as I read it, but they change the feel, and X7 adds size and may cost credits.
- **M8 Streaks**: keep them gentle, or leave them out.
- **G9 Calendar decorations**: Hijri dates differ by country.
- **Real reciter recordings** (not in the tables): letting children hear a qualified human reciter for each ayah and dua would help more than anything the browser can do. It needs recordings you have permission to use, and they add a lot of size (or need to be downloaded once). The rule against the synthetic narrator reading Arabic would not change.
- **AI-generated art**: see below.

## How the new tools could help

- **Game design skill:** write a short design document for a bigger system, such as missions (M2) or home furnishing (M4), section by section for you to approve before I build it.
- **Balance check skill:** for M10, using the real coin and price numbers in the code.
- **Playtest report skill:** turn notes from your children playing into a ranked fix list. It can also make a blank form for testers.
- **Performance skill:** for F1, on slow phones and tablets.
- **Image, 3D and sound generation tools** (Higgsfield, Meshy, MahirGPT are connected to this session). They are paid, so I would not use them without asking. I suggest not using generated pictures in the game itself:
  - Pictures would make the file much bigger.
  - They would not switch between light and dark or between Simple and Detailed.
  - Generated people may come out with faces or clothing that break the rules.
  - The current drawn style can be animated, which pictures cannot.

  Where they could help: mood boards to choose a style direction for I4 (for you to look at, not shipped), app store pictures later, and a few short sound effects for X7.

## A suggested first batch

Quick, high-value items that work well together:

1. **Feel:** G1 walking animation, V1 coins fly to the counter, V2 level-up moment, V3 answer feedback, V4 tap ripple, X1 more varied effects.
2. **Clarity:** U1 ticks for what's done today, U2 Android back button, U3 "new version" bar, I1 result stars, G6 menu icons.
3. **Check:** F1 speed check before and after, with the tests run as usual.

All three parts of the first batch are built. The speed check is `tests/perf.js`. On a CPU slowed 6 times, drawing the town went from 21 to 24 ms (Detailed) and from 12 to 15 ms (Simple). Walking stays at 60 frames a second.

The second batch could then be the learning and long-term items: M1 practice what you missed, M2 today's missions, M10 balance check, I3 word highlighting, U4 first-time welcome and U5 parent lock.
