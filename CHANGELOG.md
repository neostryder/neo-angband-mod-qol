# Changelog

All notable changes to this mod are recorded here. Versions follow the mod's own
`manifest.json`, which is what the game reads, and each released version has a
matching git tag that an install pins itself to.

An entry has to matter to somebody running the mod. Documentation wording,
internal refactoring and test-only additions are not recorded here. Bug fixes
are, however small.

Starting with this entry, an entry opens with one or more bracketed tags.
`[Visible]` marks a change a player would notice in the game or mod itself;
`[Internal]` marks one that touches only code, tooling, or a maintainer's own
workflow, with nothing for a player to see. A further tag (`[Security]`,
`[Balance]`, `[UI]`, `[Modding-API]`, `[Localization]`, `[Save-Compat]`,
`[Docs]`, `[Content]`, `[Compatibility]`, and others as they come up) names
what kind of change it is. Lists appear in this order and each is omitted
when empty for a release: Added, Changed, Removed, Fixed. Earlier entries
were not retagged.

## [Unreleased]

## 1.14.0-beta.3 - 2026-12-29

### Added

- [Visible] [Content] **Two optional Attunement devices now teach runes and flavors.** The Staff of Attunement turns up from depth 20 and the rechargeable Rod of Attunement from depth 50, and each use teaches one unknown rune on a wearable item or identifies one unknown flavor. Both are off by default and appear only in the dungeon, and a separate setting lets them into random store stock (neostryder/neo-angband#389).

- [Visible] [UI] **Birth options can now show what they affect, and a review screen can list your changes before you start.** Both settings are off by default. One marks each birth option with D (difficulty) or I (item generation) and a one-line hint, and the other lists every birth option that differs from its default before the final key, with one key to skip the review (neostryder/neo-angband#392).

- [Visible] [Balance] Random artifact set size (mod API 2.4.0) builds 1x to 4x the usual number of random artifacts, each proportionally rarer, and defaults to 1x (#390).

- [Visible] [UI] Context help now explains the selected command in the command browser.

- [Visible] [UI] Rejoin wrapped prose now rewraps prose help paragraphs to the current width and leaves tables, key hints, art, and aligned lines as laid out.

- [Visible] [UI] An optional setting adds a one-line epigraph to the death, retirement, and victory screens and the character dump.

- [Visible] [UI] An optional setting waits for a key after the object part of a level feeling. Auto-more still skips the wait.

- [Visible] [Modding-API] Gear comparison now shows blows per round, known weapon damage per round with a line for each known brand and slay, and the mana cost and failure rate of each learned spell. Each new row has before, after, and delta values.

### Fixed

- [Visible] [UI] **The death screen now stays up and its closing line shows.** The fix is in Neo Angband itself, so QoL needs no update, but you need Neo Angband 1.23.0-beta.5 or later (neostryder/neo-angband#393).

- [Visible] [Balance] **The random artifact set size setting now applies to your first new character.** The game used to read the setting too late, so a new character always got the 1x set whatever size from 1x to 4x you chose. This needs Neo Angband 1.23.0-beta.5 or later (neostryder/neo-angband#390).

- [Visible] [UI] Rejoin wrapped prose keeps the original rows of help paragraphs that contain layout markers, even when the game classifies them as prose.

- [Visible] [UI] A command's help line in the command browser now moves with it when another mod changes its key.

- [Visible] [UI] Gear comparison now labels learned spell rows by name instead of spell index, such as "Magic Missile mana cost" and "Magic Missile fail chance (%)".

- [Visible] [Modding-API] Loadouts now put a saved ring back on the second ring finger when the first is empty, instead of reporting that slot as incomplete.

- [Visible] [Modding-API] **You can now compare gear, manage loadouts, and cancel a loadout swap with QoL commands during play.** The game skipped these three commands because of how they were named, though the Game-menu entries "Compare gear..." and "Loadouts..." were not affected by this. Mod authors can find them as `qol:compare-gear`, `qol:loadouts`, and `qol:cancel-loadout` (neostryder/neo-angband#505).

## 1.14.0-beta.2 - 2026-10-30

### Changed

- [Visible] [Compatibility] **Quality of Life now needs Neo Angband 1.23.0-beta.1 or later.** The earlier 1.22.0 floor named a game that offers only mod API 1, so a player on it could be offered this mod and fail to load it.

## 1.14.0-beta.1 - 2026-10-30

### Changed

- [Visible] [Modding-API] **Quality of Life now runs on mod API 2.** The mod declares auto-dig, the pref file policy, torch and lantern ignoring, the display niceties, the reworded message, and the F2 purge as policy tables the game applies itself, and keeps code only for remembering settings, the backup folder, and the two shortcut cards. It needs game version 1.22.0 or later. The shortcut cards are drawn by the game as ordinary panels now, in the game's own style, and every setting, stored preference, and backup behaves as before. Restoring remembered settings onto a new character needs the game's option store, which only a first-party mod can reach for now.

### Removed

- [Internal] **Removed this repo's own Discord release announcer.** Its workflow, script and test are gone. The releases site at releases.rpgm.tools now posts each new release to the Neo Angband announcements forum.

## 1.13.0 - 2026-09-27

### Changed

- [Visible] [UI] **The mod's description points to AnybandUI for the display features.** Anyone looking for zoom, hover cards or the accessibility displays in the mod manager is told where they went.

### Removed

- [Visible] [UI] **Zoom and pan, Map overview hover cards, first-encounter alerts, the itemized quiver, sharper shrunken tiles, and the enlarged, high-contrast and colourblind displays have moved to the AnybandUI mod.** Quality of Life no longer draws any of them. To keep using them, install AnybandUI and turn on the matching switches there. They all start off, zoom included, although zoom was on by default here. Your saved zoom level and each character's record of first encounters start fresh.

## 1.12.0 - 2026-09-26

### Added

- [Visible] [Content] **Misc. niceties also makes upstream's own text clearer.** It rewords 16 pieces of Angband 4.2.6's text, such as naming the stat each drain dart takes.

- [Visible] [Docs] **TEXT_CHANGES.md lists every text change Misc. niceties makes.** Each entry gives the upstream file and line, the text before and after, and the reason; a test keeps the list and the shipped patches in step.

### Changed

- [Visible] [UI] **Misc. niceties is now a content section, so it can carry text patches.** A choice you already made carries over.

- [Visible] [UI] **Setting descriptions read more plainly.** The QoL rule descriptions in the mod manager are rewritten for clarity; every toggle works as before.
- [Visible] [Docs] **The README's cloud-backup instructions are shorter and plainer.** The rest of the README, the terms and the AI usage policy are reworded too.

## 1.11.0 - 2026-09-24

### Added

- [Visible] [UI] **The First Sightings card now shows a monster's actual tile art instead of its ASCII glyph whenever a graphics pack is active.** The badge draws the race's tile over a neutral floor background, matching how the dungeon view itself draws that monster; ASCII mode is unaffected, and a race the active pack has no art for still falls back to its glyph (#256).

- [Visible] [UI] **Quality ignore can now treat torches and lanterns independently.** Two new toggles, "Quality ignore: always ignore torches" and "...always ignore lanterns", sit alongside the existing single light-source quality tier instead of replacing it, so a build that refuels a Lantern of Shadows from lanterns found on the floor can hide torches without losing sight of lanterns, or the other way around. A real light artifact, or one inscribed `!k` or `!*`, is never ignored by either toggle. Reported by `WikiWantsYourPics` on r/angband (#267).

## 1.10.0 - 2026-09-22

### Added

- [Visible] [UI] **New toggle: purge queued input.** With "Purge queued input" on, an unused key (F2, if nothing else already has it) sends Escape for you - enough presses at once to back out of several stacked menus or prompts, instead of clearing a backlog of them one Escape at a time. Holding the key down sends Escape only once: the host's own judgement on whether a keypress continues one you are still holding, versus a fresh distinct press, keeps an accidental long hold from spamming cancels, while a genuine burst of separate presses purges again each time (#35).

- [Visible] [UI] **Subwindow zoom now auto-fits a panel's actual size instead of only remembering a fixed step.** A tiled panel that has never been zoomed by hand keeps picking the largest readable rung that still fits whenever it is resized, a tiling layout changes, or the window itself resizes, so the same layout travels across screen sizes without manual retuning. A panel already zoomed by hand with Ctrl-Wheel or the +/- controls is left alone (#276).

- [Visible] [UI] **Misc. niceties now also shows a colour key on the visible-monster list ('[').** With the bundle on, the screen's footer carries a one-line key naming that violet marks a unique, red marks a monster whose native level is above the current dungeon depth, and white means an ordinary monster for the depth - the same convention the row colours already followed (#269).

- [Visible] [UI] **Choosing a cloud-backup folder now also reports how many characters are already sitting in it.** The "Choose cloud-backup folder..." Game-menu row names the folder and, when the host build supports it, counts how many `.neochar` files it can already identify there - useful confirmation on a second machine, where the folder just picked is an existing Dropbox full of characters rather than an empty one. The actual "found a character not yet here, want to bring it in" offer is the host's own new checkpoint at the character-select screen, not something this mod adds a second copy of (#24).

## 1.9.0 - 2026-09-20

### Added

- [Visible] [UI] **New toggle: itemize the quiver in the Inventory subwindow.** With "Itemize the quiver in the Inventory subwindow" on, the passive Inventory subwindow lists each distinct stack of ammo or thrown items by name under a "--Quiver--" heading, the same way the dedicated quiver picker already does, instead of just a capacity count like "in Quiver: 7 missiles" (#254).

### Fixed

- [Visible] [UI] **The high-contrast and colourblind-correction accessibility filters no longer clash when both are enabled.** The colourblind correction now takes priority on its own instead of stacking a flat contrast and saturation boost on top of its already colour-shifted output, which had amplified the distortion into a broken-looking result (#209).

## 1.8.3 - 2026-09-13

### Fixed

- [Visible] [UI] **The earlier play-view zoom ladder expansion now reaches 128-pixel cells.** Its saved-height migration, narrow-pane handling, and automatic fitted default stay aligned with the wider range (#253).

- [Visible] [UI] **Returning to the game after an Alt-Tab no longer changes the play-view zoom.** A focus-time resize without a changed game surface now leaves the responsive grid alone (#264).

- [Visible] [UI] **Ctrl-Wheel now works after resuming a character from the title screen.** Resume now crosses the same gameplay-grid activation boundary as loading or completing character birth (#183).

- [Visible] [UI] **The responsive status sidebar now stays inside the tiled play view.** Its clipping layer follows the main display surface, so it cannot bleed into a neighbouring subwindow (#263).

- [Visible] [UI] **Each tiled subwindow now keeps its own zoom after a reload or pref-file transfer.** Its per-panel level is saved with the Quality of Life preferences and now rides alongside the core tiling layout in "Dump window settings" and "Load a user pref file" (#262).

- [Visible] [Save-Compat] **First-encounter notebooks now survive reloading a named character.** The saved sighting list no longer treats the host's separately managed display name as a different character identity (#259).

- [Visible] [UI] **Quality of Life cards now clean themselves up when the plugin is unloaded.** First-sighting alerts and shortcut helpers no longer leave their timers, queues, or open cards behind during a mod teardown (#251).

- [Visible] [UI] **Choosing no responsive status sidebar now gives its space back to the play view.** The grid releases the sidebar reservation and refits using the full available pane (#252).

- [Visible] [UI] **Play-view zoom now has more useful steps at both extremes.** You can zoom out below 16-pixel cells and zoom in beyond 48 pixels, while existing saved zoom heights carry forward unchanged (#253).

## 1.8.2 - 2026-09-13

### Fixed

- [Visible] [UI] **The responsive status sidebar now disappears in the same key event that opens the Game menu.** It no longer has a moment to cover the first frame while core changes its display mode to the full-screen modal (#250).

## 1.8.1 - 2026-09-13

### Fixed

- [Visible] [UI] **The responsive status sidebar no longer draws over the Options Menu, or any other full-screen modal.** It already hid over the level map and a shop screen; it now hides over everything else core itself treats as a full-screen takeover too (#250).

## 1.8.0 - 2026-09-13

### Added

- [Visible] [UI] **Each tiled subwindow now has its own zoom level.** Hover a panel and use Ctrl-Wheel, or focus it and use Ctrl-+ or Ctrl--; faint - and + title-bar controls offer the same adjustment (#241).

### Fixed

- [Visible] [UI] **The zoomed play view now starts fitted to the available pane instead of stopping at the old 48-pixel zoom ceiling.** Its default uses the pane's binding dimension and sidebar width, then returns to the normal saved zoom steps after a manual zoom (#240).

- [Visible] [UI] **The responsive sidebar now leaves the same one-column separation before the play map as vanilla Angband.** Its DOM padding no longer adds an extra empty column when zoom, pan, and responsive layout are enabled (#242).

- [Visible] [UI] **The responsive status sidebar no longer covers a shop's own item listing while zoom, pan, and responsive layout is enabled.** It now hides for a shop screen the same way it already does for the full-level map (neo-angband#234).

## 1.7.0 - 2026-09-12

### Added

- [Visible] [UI] **Misc. niceties now also shows the selected store item's full description on the message line while browsing stock.** The same off-by-default bundled setting continues to mark overlong list names with trailing ellipses (#214).

- [Visible] [UI] **Misc. niceties adds a bundled display toggle, starting with trailing ellipses for store item names that exceed their list column.** More small independent display conveniences can join the same off-by-default setting later (#214).

### Changed

- [Visible] [UI] **Sharpen zoomed graphics now also enables a full-detail Map overview in ASCII and graphics modes.** The completed picture is smoothly reduced to fit instead of compressing several ASCII grids into one cell (#212).

### Fixed

- [Internal] [Save-Compat] **First-encounter notebooks now share the Quality of Life preferences envelope with remembered settings, display settings, and repeated-action shortcut dismissal.** Saving any one of those preferences no longer silently overwrites another (#200).

- [Visible] [UI] **The enlarged responsive display no longer moves the game canvas according to a different browser-window measurement.** The zoom layout now follows the core's measured game surface, so a bounded or offset game view stays full-sized and aligned when enlarged display is enabled (#207).

## 1.6.2 - 2026-09-11

### Fixed

- [Visible] [UI] **First-encounter alerts no longer crash the mod on boot.** With that rule enabled, `register()` read the live player from the wrong place and threw before installing any of the mod's other effects, rooms or commands, so the whole mod showed "NOT WORKING" in the Mods menu regardless of which other rules were on (#206).

## 1.6.1 - 2026-09-11

### Fixed

- [Visible] [UI] **The repeated-action shortcuts card no longer overlaps its own title text with the close button, and no longer shows an unwanted horizontal scrollbar when its "Rest as needed" row overflows.** The card's bitmap-glyph text sits wider per character than the system font it replaced, and its layout was not widened or given room to wrap to match; the title now wraps clear of the close button and the card is wide enough for its one shortcut row to fit on a single line (#203).
- [Visible] [UI] **A stray key or a Ctrl-Wheel event on the title, birth, or naming screens no longer activates the responsive gameplay grid.** With zoom and pan enabled, any unhandled keydown - a bare Alt press among them - or a Ctrl-Wheel event used to activate the grid immediately, applying a saved gameplay zoom to a screen that is still letterboxed at a fixed size and shrinking the visible title art and menu into a corner of the window. Activation now waits until the title, birth, and naming flow has genuinely finished (#205).

## 1.6.0 - 2026-09-11

### Added

- [Visible] [Accessibility] **The repeated-action shortcuts card now offers a "Don't show this again" checkbox.** Checking it before closing the card stops it from opening again on later characters; the trigger-key binding itself is left untouched either way (#198).

### Changed

- [Internal] [Accessibility] The title/birth boot-phase tracker used to track gameplay zoom activation now listens through the game's own input door instead of a raw `window` keydown listener, so a keystroke owned by an open mod panel's own field can no longer be misread as a title-screen command (#151).

### Removed

- [Visible] [Accessibility] **Repeated-action shortcuts no longer offers cardinal run bindings.** A run is already one key (`.` plus a direction in the original keyset, one shifted direction key in roguelike), so a bound shortcut saved nothing. Only the conditional-rest shortcut remains (#151).

### Fixed

- [Visible] [Accessibility] **The repeated-action shortcuts setup card no longer covers the screen, and no longer leaves the game zoomed in tight after it closes.** It is now a small non-modal card in the corner, the same shape as the first-encounter alert card, so it can be left open or dismissed without blocking a click or keypress meant for the game underneath (#151).

- [Visible] [UI] **The status sidebar's vitals rows no longer stretch apart to fill the window height.** They now pack at the top, matching the original game's layout (#196).

- [Visible] [UI] **The status sidebar, and every other card this mod draws (first-encounter alerts, the activation-shortcut helper, the map hover card, and the repeated-action shortcuts card), now render their text with the exact same bitmap terminal glyphs the game's own display uses, right-align numbers, and show the original blank-line grouping between the sidebar's vitals, stat and combat blocks.** They previously fell back to a system font that only resembled the game's own and still read as visibly different from the surrounding display, and the sidebar lost its number padding and blank separator rows to CSS whitespace collapsing (#197).

- [Visible] [UI] **A mod-drawn card's own text no longer clips its last character by a pixel on some display scales.** Each character's position is now rounded in the same whole-device-pixel space the game's own display uses, so adjacent glyphs always tile edge to edge regardless of the screen's pixel ratio (#199).

- [Visible] [Modding-API] **Most Quality of Life settings now correctly prompt a reload when toggled mid-run instead of silently doing nothing.** This covers remembering settings and cheats, forgiving pref-file parsing, map hover cards, first-encounter alerts, zoom/pan and sharpened tiles, and all five accessibility toggles (neostryder/neo-angband#186).

## 1.5.0 - 2026-09-06

### Added

- [Visible] [UI] **You can now choose a cloud-backup folder from the Escape Game menu.** Successful saves update an importable backup in that folder when the host supports folder picking (#165).

- [Visible] [Accessibility] **Repeated-action shortcuts can bind one unused key to conditional rest and cardinal runs.** The original keyset maps the offered runs to the game's existing run command, while the roguelike keyset keeps its already-single-key shifted directions. Existing shortcuts are never overwritten (#151). Reported by `misha_cilantro`.

- [Visible] [UI] **First-encounter alerts show a small card the first time this character meets a monster type or picks up an artifact.** The card names the monster or artifact and its native depth, and a monster's card adds a threat badge - Unique, Deadly, Out of depth, or First sighting - so an out-of-depth wanderer or a unique stands out instead of scrolling past unnoticed. The card is non-modal: it never takes a keypress or a click meant for the game, and it clears itself after a few seconds or its own close button. Tracked per character, so a new character sees every card again (#56). Reported by `Wozar` on r/angband.

## 1.4.0 - 2026-09-02

### Added

- [Visible] [Accessibility] **The activation shortcut helper now offers an unused keymap whenever you learn a spell or gain a known activatable item.** Accept the suggested function key, choose another free trigger, or decline the individual offer. The helper uses a host-owned modal that closes with Escape and never overwrites an existing shortcut (#167).

### Changed

- [Visible] [Compatibility] **This version requires Neo Angband 1.8.0 or newer.** The helper uses the new ability-gained notification and consented keymap facade, neither of which exists on an older engine.

## 1.3.0 - 2026-09-02

### Added

- [Visible] [UI] **Enlarged display, high-contrast display, and colourblind correction are now real, independent visual accommodations.** Enlarged display uses the responsive grid at a larger default size even when ordinary zoom and pan are off. High contrast and a red-green daltonization correction filter the final ASCII or graphics frame, plus the Quality of Life status sidebar and Map hover cards (#166).

## 1.2.0 - 2026-09-01

### Added

- Three independent, opt-in accessibility accommodation choices: enlarged
  display, high-contrast display, and the activation-shortcut helper. They are
  configured on the Quality of Life mod's own options page before a new run,
  rather than being a single blanket accessibility switch.

## 1.1.1 - 2026-08-29

### Fixed

- The first `Ctrl-=`/`Ctrl--` or `Ctrl-Arrow` input during gameplay-grid
  activation is now cancelled and applied after activation instead of leaking
  to Electron or disappearing. The same activation gap swallowed the first
  `Ctrl-Wheel` completely; it now applies the pointer-targeted zoom after the
  grid becomes active.
- The documented play-grid zoom keys are `Ctrl-=` and `Ctrl--`. Holding Shift
  with either zoom key scales the independent HUD/sidebar instead.

## 1.1.0 - 2026-08-27

### Changed

- **This version requires Neo Angband 1.1.0 or newer.** `manifest.json`'s
  engine range moves from `>=1.0.0` to `>=1.1.0`: real zoom and pan rides a
  new core display-geometry seam (`ctx.display`, `GlyphTerm.setReflow` and
  friends) that does not exist on an older engine. An out-of-range engine is
  a hard refusal in the host, not a degraded load.

### Added

- **Real zoom, pan, and responsive layout.** The play grid and `M` map now
  reflow to show more or fewer whole cave cells instead of magnifying a fixed
  canvas. `Ctrl-=`/`Ctrl--`, `Ctrl-Arrow`, pointer-targeted
  `Ctrl-Wheel`, and two-finger pinch/swipe cover keyboard, mouse, and touch.
  The sidebar scales independently, remains anchored top-left, and becomes a
  fitted paged top strip on phone-width grids. Zoom, interface
  scale, and map detail persist as one install-wide device preference.
- **Sharpen zoomed graphics** is an optional, off-by-default nearest-neighbour
  sampler for crisper pixel-art edges when graphics tiles are reduced. ASCII
  rendering is unaffected.

### Fixed

- **Zoomed responsive screens could produce scrollbars or clipped content.**
  The title now keeps the engine's centered viewport fit instead of inheriting
  gameplay zoom. The gameplay grid centers complete cells in both axes and
  refits on every resize. Short and phone-width sidebars use reachable fitted
  pages instead of horizontal or vertical scrolling. Phone footer prompts get
  a wider grid floor, while text-heavy screens use the centered fixed fit and
  no longer sit underneath the sidebar.

- **Hover cards on the Map overview dismissed the map on any click.** The
  overview's own window-capture `pointerdown` handler closes the `M` screen
  on the first pointer down, and this mod used to disarm itself the same way,
  so there was no usable way to keep the map open long enough for a card.
  Clicks and holds over the map box now inspect instead of dismissing; any
  key still closes the overview.

### Changed

- **Hover cards cover every resolvable cell, with dwell/hold timing and a
  tile preview.** Mouse: 2-second dwell on one grid opens a card that closes
  when the pointer leaves that grid. Touch/pen: 1-second hold opens a card
  that stays until a tap elsewhere. The card shows a magnified tile snapshot
  plus a kind label and knowledge-gated text for terrain, creature, item,
  trap, shop, or the player's own character (via `describeLookGrid`).
- **Map hover geometry follows a zoomed or panned map window.** Cards and their
  tile previews now resolve through the live map rectangle and cave-space
  origin instead of assuming a fixed 80 by 24, whole-level overview.

## 1.0.0 - 2026-08-26

### Added

- Hover cards on the Map overview (`qol.mapHoverCards`, off by default):
  resting the mouse over an object or a creature on the `M` screen shows a
  card describing what you currently know about it, gated by the same
  identify/memory rules the main screen uses. Objects and creatures only,
  not plain terrain. Desktop with a mouse; a touch-only device leaves this
  off regardless of the toggle.

## 0.15.3

Added a Terms of Use and a shared Code of Conduct alongside the existing
LICENSE policy, and a README screenshot of the mod's enable prompt.

## 0.15.2

### Fixed

- The development lockfile resolved a `nanoid` version covered by an npm High
  advisory (custom generators can loop indefinitely when size is zero) through
  a transitive PostCSS dependency. `nanoid` is a development-only dependency
  not reachable from any shipped code path in this mod; the lockfile now
  resolves the fixed version.

## 0.15.1

### Fixed

- The install section claimed the game checks every file against a SHA-256 that
  ships inside it, and that a replaced tag or an intercepted download therefore
  fails rather than runs. The game does not do that. It records a digest of the
  bytes that arrived, which answers whether the copy on your machine has changed
  since it was installed, and cannot answer whether what arrived is what was
  published here. What the install does give is a pinned tag rather than a
  branch, so what arrived cannot change under you afterwards. The README ships
  inside the installed mod, so this correction needs a release to reach anybody
  who already has it.

## 0.15.0 - 2026-08-15

### Added

- **Keep reading a pref file past a mistake** (on). Angband 4.2.6 prints one
  error and abandons the whole file on the first bad line, which is how a
  graphics pack with a single typo in it silently half-loads. This applies the
  whole file and limits only how many errors it tells you about.
- The engine range stays at `>=0.18.0` rather than rising to gate this one
  toggle. An older engine has no error-policy seam, and refusing the whole mod
  would cost a player auto-dig and remembered settings to buy this. So the toggle
  degrades on an older host and says so in the log rather than sitting switched
  on while doing nothing.

## 0.14.0 - 2026-08-06

### Added

- `manifest.json` declares its `repository`. This is the field an import reads:
  install the mod from a `.zip` and the copy on disk pins itself to the
  repository its own manifest names. Without it an imported copy binds to
  `file:import`, and the update check has no repository to ask, so the one
  install route that does not start at a repository produced the one copy that
  could never be updated.

### Changed

- `author` is `neostryder` rather than `neostryder (RPGM Tools)`. The mod list
  already trimmed the parenthesis, and the detail pane printed the full string,
  where it read as two names for one person.

## 0.13.0 - 2026-08-02

### Added

- **Remember my settings** (on). Angband keeps a character's options inside that
  character's save and nowhere else, so they die with the character and every new
  life begins by setting them all again. This stores what you chose in the `=`
  menu and applies it to the next character you create. Upstream's answer is the
  pref file, which is a file you have to know exists and remember to write.
- **Remember cheat options too** (off). Switching a cheat option on forces its
  score twin and permanently bars that character from the score list, so
  inheriting one unasked is the single case where remembering does damage. Opt-in
  for that reason.
- Three kinds of option are excluded, and the filter runs on the way in as well
  as on the way out, so switching a toggle off takes effect against what is
  already stored rather than only against what is stored next. Birth options are
  frozen at character creation and already carry forward by the game's own route.

### Requires

- Engine 0.18.0 or newer, for the options-changed hook, storage that outlives a
  character, and the new-character hook. None of those seams names this mod.

## 0.12.0 - 2026-08-01

### Changed

- The description is rewritten as short paragraphs. The previous one was long
  enough to squeeze the mod manager's list down to a single visible row with no
  way to scroll it. Nothing about what the mod does changed. The manager's own
  half of that problem is fixed in the game: the pane is capped, and a "Read the
  full description" row opens the whole thing in a viewer that scrolls.

## 0.11.0 - 2026-08-01

### Added

- `engine` is declared as `>=0.10.0`. This mod ships a `plugin.js`, and a plugin
  is exactly the case where the game's own version is load-bearing. An absent
  range is allowed, and right, for a pack that is pure data.

### Changed

- The gamedata and the plugin builder come from npm rather than from a sibling
  checkout of the game. The test suite now proves this mod against exactly what a
  third-party author would install, and `plugin.js` is built from a pinned copy
  of the builder rather than from whatever is in a neighbouring working tree.

## 0.10.0 - 2026-07-31

### Changed

- **The mod is no longer bundled inside the game, and its source lives here.**
  The game used to ship this mod inside its own build with only the built
  `plugin.js` copied to this repository, which made this repository a publishing
  target rather than the mod's home: nothing here could be built, tested or
  typechecked on its own. The repository root is the mod folder, so
  `manifest.json` and `plugin.js` sit beside the source they come from, which is
  the pair the game fetches.
- The version was `1.0.0`, ahead of a game at `0.10.0`, and the description still
  called the mod bundled. Both corrected.

### Fixed

- The mod had never been typechecked. Its previous home was outside the game's
  `tsconfig` include list, so it was transpiled, which strips types without
  checking them. A reference to a type with no import had been sitting in the
  test the whole time.
