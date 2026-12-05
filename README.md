# Quality of Life

Conveniences for [Neo Angband](https://github.com/neostryder/neo-angband) that are
**not** part of faithful Angband, as a mod.

**This is a mod.** It is off until you enable it, every tweak inside it is a named
switch you can turn off on its own, and disabling the mod leaves the game exactly as
Angband 4.2.6 plays it.

![The mod manager's confirmation screen for turning Quality of Life on](docs/img/qol-enable.jpg)

## Options this mod leaves alone

It does not touch Angband's own options. Those ship in the game with their upstream
defaults, and this mod has no opinion about them: if you want `auto_more` or
`show_damage`, they are in the game's Options screen and always were. What is here is
behaviour Angband does not have.

## Available toggles

```mermaid
flowchart TD
  M["The game asks the mod for its hooks and policies<br/>with the switches you set"] --> D
  subgraph D["Declared: the game applies these itself"]
    A1["qol.autoDig: walk-blocked-by-diggable"]
    A2["qol.forgivingPrefFiles: pref-errors"]
    A3["qol.ignoreTorches and qol.ignoreLanterns: ignore"]
    A4["qol.miscNiceties: display-options and message wording"]
    A5["qol.purgeQueuedInput: purge-input on F2"]
  end
  M --> H["Hooks: abilityGained for the shortcut helper,<br/>optionsChanged for remembered settings"]
  G["The game is ready: start runs"] --> S1["Backup folder: copy every save"]
  G --> S2["Shortcut cards open as host panels"]
  G --> S3{"qol.rememberSettings and a new character?"}
  S3 -->|"Yes"| S4["Read the stored settings,<br/>apply the filtered set to the character's options"]
  H -->|"The player closes the options menu"| W["Store the filtered settings"]
  S4 --- W
```

*Source of truth: `plugin.ts`, `remember.ts`, and `preferences.ts`.*

See the [settings reference](SETTINGS.md) for every flag, its default, and when a change takes effect.

| Setting | Default | What it does |
|---|---|---|
| **Birth option explanations** (`qol.birthOptionAnnotations`) | off | Birth options get a D if they change difficulty, I if they change which items appear, or D/I for both, and the selected one gets a hint. None turns off scoring directly. |
| **Review birth options** (`qol.birthConfirmOptions`) | off | Before the final key that starts your character, a screen lists every birth option that differs from its default. One key continues, Escape goes back, and S starts over. |
| **Attunement devices** (`qol.attunement`) | off | Adds a Staff of Attunement from depth 20 and a rarer Rod of Attunement from depth 50, both dungeon-only unless Attunement in stores is on. Each use teaches one unknown rune on a wearable item or identifies one unknown flavor. |
| **Attunement in stores** (`qol.attunementStores`) | off | With Attunement devices on, the staff and rod can also turn up in random store stock, black market included. Items already on shelves or sold do not change. |
| **Random artifact set size** (`qol.randartSetSize`) | 1x | Builds 1x, 2x, 3x, or 4x the usual number of randomized artifacts for the next new character and lowers each one's chance to appear by the same factor. Fixed artifacts and sets already generated for saved characters do not change. |
| **Autofight** (`qol.autofight`) | off | Melee the nearest visible monster if it is adjacent. Use F3 when available, or choose Autofight in the Game menu. |
| **Autoexplore** (`qol.autoexplore`) | off | Take one step on known ground toward the nearest reachable unexplored area. Use F4 when available, or choose Autoexplore in the Game menu. |
| **Auto-dig on walk** (`qol.autoDig`) | on | Walking into a rubble pile or mineral vein you can tunnel through starts digging, instead of just bumping into it. You still stop after each attempt and never step onto the dug-out square in the same move. |
| **Remember my settings** (`qol.rememberSettings`) | on | Changes you make in the `=` options menu are kept, and every new character starts with them. Your existing characters are never touched. |
| **Remember cheat options too** (`qol.rememberCheats`) | off | Include the cheat options in what is remembered. Off by default, because a cheat option permanently bars that character from the score list. |
| **Keep reading a pref file past a mistake** (`qol.forgivingPrefFiles`) | on | Angband stops reading a pref file at the first line it cannot understand, throwing away everything below it. With this on the file is read to the end and the bad lines are skipped. You are told about the first 20 mistakes. |
| **Accessibility: activation shortcut helper** (`qol.accessibilityMacroWizard`) | off | When you gain a spell or known activation, offers an unused shortcut key for the casting or activation command. You may accept, choose another key, or decline. |
| **Accessibility: repeated-action shortcuts** (`qol.accessibilityRepeatShortcuts`) | off | Offers an unused one-key shortcut for resting as needed. Existing shortcuts are never replaced. Reported by `misha_cilantro`. |
| **Purge queued input** (`qol.purgeQueuedInput`) | off | Claims an unused key (F2, if nothing else already has it) that sends Escape for you - enough presses at once to back out of several stacked menus or prompts. Holding the key down sends it only once; a genuine burst of separate presses sends it again each time. |
| **Quality ignore: always ignore torches** (`qol.ignoreTorches`) | off | Treats every Wooden Torch as ignored, independent of whatever quality tier you have set for light sources and of the matching lantern toggle below. A real torch artifact, or one inscribed `!k` or `!*`, is never ignored by this. |
| **Quality ignore: always ignore lanterns** (`qol.ignoreLanterns`) | off | Treats every Lantern as ignored, independent of whatever quality tier you have set for light sources and of the matching torch toggle above - useful when only torches are floor noise, such as a build that refuels a Lantern of Shadows from lanterns found on the ground. A real lantern artifact, or one inscribed `!k` or `!*`, is never ignored by this. Reported by `WikiWantsYourPics` on r/angband (#267). |

Zoom and pan, hover cards on the Map overview, first-encounter alerts, the itemized quiver, sharper shrunken tiles, and the enlarged, high-contrast and colourblind displays are now part of the [AnybandUI](https://github.com/neostryder/neo-angband-mod-anybandui) mod, where each has its own switch.

The mod exists as its own repository because a mod that is going to grow should not
need a game release to do it, and because a third-party mod and a first-party one
should be the same shape, installed by the same code, gated by the same checks.

### Memorial epigraphs

Memorial epigraphs adds one short line to the death, retirement, and victory screens and to the character dump. Each ending has its own list of 16 lines, kept in epigraphs.json. The character name, ending, turn, and seed pick the line, so the screen and the dump always show the same one, and the pick never touches the game's random numbers. The setting is off by default and takes effect after a reload.

### Pause after object feeling

Pause after object feeling waits for a key after the object part of a level feeling, so the object part is not missed when the feeling appears in two parts (danger, then objects). The Auto-more option still skips the wait. The setting is off by default and takes effect after a reload.

### Context help

Context help shows a one-line explanation under the selected action in the item context menu and the command browser. Hints the game already shows stay as they are. If another mod moves a command to a different key, its help line moves with it. The help line never reveals item properties your character has not learned. The setting is off by default and takes effect after a reload.

### Rejoin wrapped prose

Rejoin wrapped prose joins paragraphs that were hard-wrapped at a fixed width and rewraps them to the current screen width. It covers help pages the game classifies as prose, semantic prose blocks, character backgrounds, and item flavor descriptions. Help paragraphs that contain layout markers keep their original rows. Tables, key hints, ASCII art, aligned and indented lines, message text, and the mod-management screens stay as laid out. The setting is off by default and takes effect after a reload.

### Richer weapon and armor shops

Richer weapon and armor shops raises the most an item can sell for to the poorest Armoury owner and the poorest Weaponsmith owner from 5000 to 10000 gold. Other owners and shops keep their limits. The setting is off by default and takes effect after a reload.

### Fragile town books

With Fragile town books on, acid destroys the spell books sold in town, as fire already does in Angband 4.2.6. Dungeon-only books keep their protection from acid, fire, cold, and lightning. Each class's book list sets which of its books count as town books. The setting is off by default and takes effect after a reload.

### Fragile food

Fragile food lets fire and acid destroy food and mushrooms, both in your pack and in floor piles. The setting is off by default and takes effect after a reload.

### No lava in town

No lava in town fills every grid where the town would have had lava with granite, the same rock that fills the rest of the town and sits beside the stairs. Buildings, monsters, items, your starting spot, and every level generated afterward come out as they would have without it, and dungeon lava is untouched. The setting is off by default and takes effect after a reload. With it off, towns generate exactly as in Angband 4.2.6.

### Gear comparison

Turn on the Gear comparison setting to add "Compare gear..." to the Game menu and a "compare gear" command. Pick an item from your known carried gear, the floor under you, or known store stock, then pick a worn slot it can go in. Rings offer both hands. The screen shows the game's own before, after, and delta values for speed (110 is normal), armor, global to-hit and to-dam, blows per round, known weapon damage per round, the failure rate and mana cost of each learned spell, shots per turn, extra movement, hit points, spell points, carried weight and weight limit in pounds, stats, skills, resistances, and object and player flags.

Comparing never wears, removes, or buys anything. The comparison uses only runes your character has learned, so when unknown runes are present a zero change can still hide an effect, and the screen tells you so. Global to-hit and to-dam leave out the weapon's own bonuses. Weapon damage has a separate line for each known brand and slay. Stats above 18 appear in the game's internal encoding, so 18/50 shows as 68, and the stat table index has its own row. Each learned spell gets before and after rows for mana cost and failure chance, labeled with the spell's name, such as "Magic Missile mana cost" and "Magic Missile fail chance (%)". Reading spells needs a permission the mod already holds.

### Loadouts

Turn on the Loadouts setting to add "Loadouts..." to the Game menu and the "manage loadouts" and "cancel loadout swap" commands. A loadout records every worn slot, empty slots included, under a name in this character's save. Saving under an existing name replaces that loadout. Each character can keep up to 20 loadouts, with names of 1 to 64 characters. The game handles the quiver as usual.

Restoring a loadout sends ordinary wear and take-off commands one at a time, and each one takes normal game time. Sticky curses still keep an item on, and if your pack overflows the game can drop an item. Items inscribed with !w, !t, or !* ask for confirmation before each move. The swap stops when you take damage, when a monster comes into view, when the game asks for other input, or when you use "cancel loadout swap". A saved ring goes back on the second ring finger even when the first is empty. Items you no longer carry are listed. Saved items are matched by their gear handle across sessions, and by the game's session object id when the game supplies one.

### Cloud backups

Open the Escape **Game menu** and choose **Choose cloud-backup folder...** to pick a folder that a cloud-sync service watches. Once a folder is chosen, every successful save updates that character's importable backup there. The row shows the folder's name and how many characters it already recognises in it, since setting up a second machine often means picking an existing Dropbox folder full of them. Choosing a different folder replaces the old choice, and cancelling the picker changes nothing. If your browser or the desktop app cannot offer a folder picker, the row is hidden.

On a build that also watches for new arrivals, opening the character-select screen offers any character in that folder that this machine does not have yet. It is a plain yes/no question and goes through the same import as Shift-M, so a character that died on this machine is still refused, just as a manual import would refuse it. Saying no leaves the file alone, and it is offered again the next time the screen opens.

The mod runs on mod API 2 and needs engine 1.23.0-beta.1 or later (`"engine": ">=1.23.0-beta.1"`), the first game build that runs API 2 mods from a mod folder.

### Accessibility accommodations

Each accessibility accommodation is its own opt-in rule, so turning one on does not turn on the others. Choose them in **Mods -> Quality of Life** before starting a character, then apply the changes and reload. They live in the mod's own settings because mods cannot add entries to the game's `=` birth-options screen.

The activation-shortcut helper opens a window after you learn a spell or gain a known activatable item. It suggests an unused function key, lets you type a different unused printable key, `Enter`, or any of `F1` through `F12`, and lets you decline. A bound shortcut opens the ordinary casting or activation command, so the game's normal item, spell, aiming and safety choices still apply.

The repeated-action helper offers `R&[Enter]` for conditional rest, the one command here that costs more than a key or two every time you use it. A cardinal run gets no shortcut: it is already `.` plus a direction in the original keyset, or one shifted direction key in the roguelike keyset, so a bound key would not save anything. Resting keeps its usual interruption checks either way. Existing keymaps are never replaced.

### Why remembering settings belongs in a mod

Angband keeps a character's options inside that character's save and nowhere else, so they die with the character and every new life starts by setting them all again. Upstream's answer is the pref file (`s` / `r` in the options menu), which you have to know about and remember to write. That is how Angband works rather than a bug, so the game keeps it and the convenience lives here.

The mod uses three general features of the mod API, none of them specific to this mod: a notice when you finish changing settings (the `optionsChanged` hook), a place to keep data that outlives a character (`store.prefs`, since a mod's save bag is inside the save and dies with it), and a way to tell whether a character was just created (`meta.newCharacter`, which a mod cannot work out for itself because the game autosaves the moment a character is born). Putting the stored settings back onto the new character reads the game's live option store, which only a first-party mod can reach today; a mod without that access keeps the capture half and says in its log that it cannot restore.

There are two exclusions. **Birth options** are fixed at creation and the engine will not change them later, and they already carry forward by the game's own route, because the birth options editor starts from your last character's choices. **Cheat and score options** are left out unless you turn on the second toggle: switching a cheat option on forces its `score_` twin, which permanently bars that character from the high score list, and inheriting that without being asked is the one case where remembering a setting does real damage. The filter applies when settings are read back as well as when they are stored, so turning the toggle off also affects what is already saved.
### Why pref-file error handling belongs in a mod

Angband 4.2.6 stops at the first line of a pref file it cannot parse: it prints one error and stops reading. One typo near the top of a converted graphics pack costs you the whole rest of the pack, with only that one error to show for it. That is a wart rather than a bug, so the game keeps it.

The engine used to carry its own cap of twenty errors, with an environment variable to change it. Angband 4.2.6 has nothing like that, so the cap was something the port had added rather than reproduced, and the port adds nothing. It was removed from the engine and rebuilt here with one improvement: the old cap still threw away everything after the twentieth error, while this toggle applies the entire file and only limits how many mistakes you are **told** about.

For mod authors: the mod declares one policy table, `prefErrors`, with `continueAfterError` and a `reportLimit`. It is a table the game applies itself rather than a hook because the three readers it governs (the `=` menu's "Load a user pref file", a mod's own `prefs` resource and the graphics pack loader) have no game state to hang a hook on, and two of them run before there is a game at all.

### Why auto-dig belongs in a mod

```mermaid
flowchart TD
  F{"Is qol.autoDig true when the mod declares its policies?"}
  F -->|"No"| ABSENT["No walk-blocked-by-diggable table is declared"]
  F -->|"Yes"| H["The game consults the table<br/>for a blocked walk"]
  H --> T{"Is the grid known, diggable,<br/>and diggable with this digger?"}
  T -->|"No"| DECLINE["The game takes its ordinary bump<br/>The decision draws no random number"]
  T -->|"Yes"| DIG["The game's own tunnel command makes one attempt<br/>The attempt can draw random numbers"]
  DIG --> E["The player spends a full move<br/>and does not step onto the grid"]
```

*Source of truth: `plugin.ts` and `README.md`. The decision uses no random draws and makes one dig attempt per step.*

In Angband 4.2.6, walking into diggable terrain spends no energy: you bump it and nothing happens. That is what the original C code does, and Neo Angband keeps behaviour like that in the base game, so auto-dig lives entirely in this mod. The engine has no auto-dig setting and no dig-on-walk code, so deleting this mod deletes the feature's code with it.

For mod authors: the mod declares one policy table, `walkBlockedByDiggable` (`attempt: "tunnel"`, `energy: "move"`, `step: false`), and the game runs its own tunnel decision and attempt for it, so the dig roll cannot drift from the tunnel command's. The decision step uses no randomness, so when the game declines a walk, the random number stream is exactly where the unmodded game would leave it, which makes the toggle safe to enable partway through a character.

## Installing

Two files: `manifest.json` and `plugin.js`. Any of:

- **In the game** - Mods -> **Install a mod...**, which fetches this repository at a
  release tag, never a branch, so what arrives cannot change under you afterwards. The
  install records a SHA-256 of every byte that arrived, which is what lets the manager
  answer later whether the copy on your machine has changed. It cannot tell you whether
  what arrived is what was published here, there being nothing to compare a first
  download against. This is the path that works in every browser, including the ones
  with no directory picker.
- **A folder** - clone this repository into your mods directory, or point the browser
  build at it with **Load mod folder**.

`plugin.js` is generated from `plugin.ts` in this repository. It is committed because
that is what an install fetches. Edit the source, not this file, and if you are
reading it to decide whether to trust it, that is exactly why it ships unminified.

## Building and testing the mod

The source and the tests live in this repository. The tests check what the mod declares to the game for each switch, and what it does with a live game, using the published engine (`@rpgm-tools/neo-angband-core`) for the option store.

```bash
pnpm install --frozen-lockfile
```

```bash
pnpm verify
```

That typechecks, runs the tests, and confirms the committed `plugin.js` is a current build of the source. An install fetches the committed `plugin.js` from a pinned tag and runs it as it is, without rebuilding it, so a stale build could pass the other checks and still be the file players run. `pnpm check` is the only check that examines it.

You do not need a checkout of the game. The engine, the content pack (Angband 4.2.6 gamedata, which the tests generate levels from) and the plugin builder are all published packages, so `pnpm install --frozen-lockfile` is the whole setup, and the tests run against exactly what a third-party author would install. A sibling checkout of [neo-angband](https://github.com/neostryder/neo-angband), or `NEO_ANGBAND_REPO` pointing at one, is only for developing against an engine change that has not reached the registry yet.

```bash
pnpm build     # rebuild plugin.js after editing plugin.ts
```
### Testing against an unreleased engine

By default the tests import the published engine from `node_modules`, the same version a player runs, which is why the dependency is pinned rather than linked. To run against an engine change that has not shipped yet:

```bash
NEO_ANGBAND_LOCAL_CORE=1 pnpm test
```

That resolves `@rpgm-tools/neo-angband-core` to `packages/core/dist` in the sibling checkout (build it first). It is a separate variable from `NEO_ANGBAND_REPO` because most contributors already have the checkout, and switching engines just because it exists would change the engine under every run without anyone noticing. If `NEO_ANGBAND_REPO` is set, it takes precedence, and a wrong path fails instead of falling back to a checkout you did not name.

## Releasing

A tag matching `vX.Y.Z` is the release: there is no separate publish step. A
minor or major bump posts an announcement to the RPGM Tools Discord's Neo
Angband announcements forum automatically, built from the matching
[CHANGELOG.md](CHANGELOG.md) heading. A patch-only bump stays quiet by design.

## Support and bug reports

[**The RPGM Tools Discord**](https://discord.gg/YegtwbHTBQ) is the fastest way
to ask anything - whether a behaviour is intended, how to get this installed,
or what you should try next. No GitHub account needed.

[Open an issue here](../../issues/new/choose) for a bug in **this mod**. Two
things belong against the game instead, and the forms will point you there: the
mod **system** (an install that fails, a load order that will not stick, a
conflict report that looks wrong), and the game **not matching Angband 4.2.6**
once this mod is switched off - changing the game is what a mod is for.

For anything that should not be public, including a security report:
**strider-angband (at) rpgm.tools**. See
[SECURITY.md](https://github.com/neostryder/neo-angband/blob/master/SECURITY.md).

Asking about AI use in this project? [AI_USAGE_POLICY.md](AI_USAGE_POLICY.md) is
the complete answer.

[TERMS.md](TERMS.md) covers use of this mod. The core repository's
[PRIVACY.md](https://github.com/neostryder/neo-angband/blob/master/PRIVACY.md)
covers what is stored and what network requests the game makes. Project
participation is subject to the shared [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).

## Licence

Same dual licence as Neo Angband and Angband: GPL v2 or the Angband licence. See
[LICENSE.md](LICENSE.md).

## Credits

Built by neostryder / RPGM Tools as part of Neo Angband. Auto-dig is ported from
neostryder's own Angband fork. Angband is the work of Ben Harrison, James E. Wilson,
Robert A. Koeneke and the Angband contributors.
