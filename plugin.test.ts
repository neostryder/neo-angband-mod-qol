/**
 * The `qol` mod's API 2 entry point: what it declares to the game for each
 * flag, and what its `start` does with a live game.
 *
 * The policy tables are applied by the game, and their behaviour (a dig on
 * walking into rubble, a pref file read past a mistake, a torch ignored) is
 * tested there and played in the lab. What this file pins is the half the game
 * cannot know: which tables THIS mod asks for, under which flags, and that each
 * one is a table the game accepts.
 */

import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import {
  api2PolicyEffects,
  api2PoliciesToHooks,
  apiRangeVerdict,
  checkApi2Policies,
  matchCapability,
  validateManifest,
} from "@rpgm-tools/neo-angband-mod-sdk";
import type { Api2Hooks, Api2InputState, Api2Policies, JsonValue, KnownGrid, KnownLevel, KnownLevelCell, KnownMonster, KnownPlayerStatus, KnownRememberedCell, KnownStore, ModApi2 } from "@rpgm-tools/neo-angband-mod-sdk";
import * as neoCore from "@rpgm-tools/neo-angband-core";
import { readHideRepeatShortcuts, readRememberedSettings } from "./preferences";
import plugin from "./plugin";

const manifestDocument = JSON.parse(readFileSync(new URL("./manifest.json", import.meta.url), "utf8")) as unknown;
const manifest = validateManifest(manifestDocument, { code: ["plugin.js"] });

const allRuleFlags = (): Record<string, boolean> =>
  Object.fromEntries((manifest.rules ?? []).map((rule) => [rule.flag, true]));
const hooksFor = (flags: Readonly<Record<string, boolean>>): Api2Hooks => plugin.hooks({ id: "qol", flags , settings: {} }) ?? {};
const policiesFor = (flags: Readonly<Record<string, boolean>>): Api2Policies => plugin.policies({ id: "qol", flags , settings: {} }) ?? {};
const engineHooksFor = (flags: Readonly<Record<string, boolean>>) =>
  plugin.engineHooks?.({
    id: "qol",
    flags,
    settings: {},
    engine: { api: "test", core: neoCore, state: undefined, registries: undefined, registry: undefined },
  });

describe("the qol mod's entry point", () => {
  it("is a schema 2 manifest on API 2, run in process", () => {
    expect((manifestDocument as { schemaVersion: number }).schemaVersion).toBe(2);
    expect(manifest.manifestSchema).toBe(2);
    expect(manifest.api).toBe(plugin.api);
    expect(manifest.api).toBe(">=2.6.0 <3.0.0");
    expect(manifest.runtime).toBe("in-process");
    expect(manifest.entry).toBe("plugin.js");
    expect(manifest.dependencies).toEqual({ core: "*" });
  });

  it("declares a range this game runs", () => {
    expect(apiRangeVerdict(plugin.api)).toEqual({ ok: true });
  });

  it("requests the grant each declaration and panel needs, and nothing else", () => {
    expect(manifest.capabilities).toEqual([
      "backup:folder",
      "ui:panel.mount",
      "keymap:write",
      "registry:menu",
      "registry:command",
      "registry:ui-entry",
      "registry:message",
      "registry:randart-size",
      "registry:store",
      "state:player.read",
      "state:monsters.read",
      "state:map.read",
      "state:inventory.read",
      "state:interaction.read",
      "input:intent",
      "state:floor.read",
      "state:stores.read",
      "state:spells.read",
      "engine:access",
    ]);
    for (const capability of manifest.capabilities ?? []) {
      expect(matchCapability(capability), capability).not.toBeNull();
    }
  });

  it("declares separate, opt-in accessibility accommodations", () => {
    const accommodations = (manifest.rules ?? [])
      .filter((rule) => rule.flag.startsWith("qol.accessibility"))
      .map(({ flag, title, default: isDefault }) => ({ flag, title, default: isDefault }));

    expect(accommodations).toEqual([
      { flag: "qol.accessibilityMacroWizard", title: "Accessibility: activation shortcut helper", default: false },
      { flag: "qol.accessibilityRepeatShortcuts", title: "Accessibility: repeated-action shortcuts", default: false },
    ]);
  });

  it("contributes nothing when the mod is enabled but every patch is off", () => {
    expect(hooksFor({})).toEqual({});
    expect(hooksFor({ "qol.rememberSettings": false, "qol.accessibilityMacroWizard": false })).toEqual({});
    expect(policiesFor({})).toEqual({});
    expect(policiesFor({ "qol.autoDig": false, "qol.miscNiceties": false })).toEqual({});
    expect(engineHooksFor({})).toBeUndefined();
    expect(engineHooksFor({ "qol.noTownLava": false })).toBeUndefined();
  });

  it("ignores flags that are not its own", () => {
    expect(hooksFor({ "bugfix.stairsReachable": true })).toEqual({});
    expect(policiesFor({ "bugfix.stairsReachable": true })).toEqual({});
  });

  it("is a mod with no engine access needed to declare anything", () => {
    /* hooks and policies are asked without the engine domain, so a public-tier install keeps every declared feature. */
    const all = { ...allRuleFlags(), "qol.miscNiceties": true };
    expect(() => plugin.hooks({ id: "qol", flags: all , settings: {} })).not.toThrow();
    expect(() => plugin.policies({ id: "qol", flags: all , settings: {} })).not.toThrow();
  });
});

describe("Attunement store policy", () => {
  it("defaults to dungeon-only and removes the filter only when stores are allowed", () => {
    expect(manifest.rules?.find((rule) => rule.flag === "qol.attunementStores")?.default).toBe(false);
    const policies = policiesFor({ "qol.attunement": true });
    expect(checkApi2Policies(policies)).toBeNull();
    expect(policies.storeAllocationExclude).toEqual([{ file: "object", key: "staff--attunement" }, { file: "object", key: "rod--attunement" }]);
    expect(api2PolicyEffects(policies, () => false).registrations.storeAllocationExclude).toBeUndefined();
    for (const flags of [{}, { "qol.attunementStores": true }, { "qol.attunement": false }, { "qol.attunement": true, "qol.attunementStores": true }]) {
      expect(policiesFor(flags).storeAllocationExclude).toBeUndefined();
    }
  });
});

describe("birth option review", () => {
  it("declares separate settings with both features off by default", () => {
    for (const flag of ["qol.birthOptionAnnotations", "qol.birthConfirmOptions"]) {
      expect(manifest.rules?.find((rule) => rule.flag === flag)?.default).toBe(false);
      expect(policiesFor({ [flag]: false })).toEqual({});
    }
    expect(policiesFor({ "qol.birthConfirmOptions": true })).toEqual({ birthConfirmOptions: true });
    expect(policiesFor({ "qol.birthOptionAnnotations": true }).birthConfirmOptions).toBeUndefined();
  });

  it("classifies every Core birth option and supplies a bounded one-line hint", () => {
    const policies = policiesFor({ "qol.birthOptionAnnotations": true });
    expect(checkApi2Policies(policies)).toBeNull();
    const rows = policies.birthOptionAnnotations!;
    expect(rows.map((row) => row.name).sort()).toEqual(neoCore.OPTION_ENTRIES.filter((entry) => entry.type === "BIRTH").map((entry) => entry.name).sort());
    expect(Object.fromEntries(rows.map(({ name, mark }) => [name, mark]))).toEqual({
      birth_randarts: "D/I", birth_connect_stairs: "D", birth_force_descend: "D",
      birth_no_recall: "D/I", birth_no_artifacts: "D/I", birth_stacking: "D/I",
      birth_lose_arts: "D/I", birth_feelings: "D", birth_no_selling: "D/I",
      birth_start_kit: "D/I", birth_ai_learn: "D", birth_know_runes: "D",
      birth_know_flavors: "D", birth_levels_persist: "D/I", birth_percent_damage: "D",
    });
    const hooks = api2PoliciesToHooks(policies);
    for (const row of rows) {
      expect(row.hint?.length).toBeGreaterThan(0);
      expect(row.hint?.length).toBeLessThanOrEqual(120);
      expect(row.hint).not.toMatch(/[\r\n]/u);
      expect(hooks.birthOptionAnnotation?.({ name: row.name, description: "", value: false, defaultValue: false })).toMatchObject({ mark: row.mark, hint: row.hint });
    }
  });

  it("requests the full host review without truncating changed option facts", () => {
    const hooks = api2PoliciesToHooks(policiesFor({ "qol.birthConfirmOptions": true }));
    const options = Object.freeze(neoCore.OPTION_ENTRIES.filter((entry) => entry.type === "BIRTH").map((entry) => Object.freeze({
      name: entry.name, description: entry.description,
      value: entry.name === "birth_no_selling" ? true : !entry.normal,
      defaultValue: entry.name === "birth_no_selling" ? false : entry.normal,
    })));
    expect(options.map((option) => option.description).join(" ").length).toBeGreaterThan(160);
    expect(hooks.birthConfirmOptions?.(Object.freeze({ options }))).toBe(true);
    expect(options).toHaveLength(15);
    expect(options.find((option) => option.name === "birth_no_selling")?.defaultValue).toBe(false);
    expect(hooks.birthConfirmNote).toBeUndefined();
    expect(hooks.birthOptionHighlight).toBeUndefined();
  });
});

describe("object feeling pause", () => {
  it("marks the object-only display_feeling message and leaves other messages alone", () => {
    const hooks = api2PoliciesToHooks(policiesFor({ "qol.pauseObjectFeeling": true }));
    expect(hooks.messagePauseAfter?.("You feel that there are superb treasures here.")).toBe(true);
    expect(hooks.messagePauseAfter?.("You feel anxious about this place")).toBe(false);
    expect(hooks.messagePauseAfter?.("Looks like a typical town.")).toBe(false);
    expect(hooks.messagePauseAfter?.("This place seems murderous, and there are superb treasures here.")).toBe(false);
    for (const flags of [{}, { "qol.pauseObjectFeeling": false }]) {
      expect(api2PoliciesToHooks(policiesFor(flags)).messagePauseAfter).toBeUndefined();
    }
  });
});

describe("random artifact set size", () => {
  it("declares a 1x through 4x setting that applies after a reload at the next new character", () => {
    expect(manifest.settings).toEqual([{
      id: "qol.randartSetSize",
      title: "Random artifact set size",
      description: "Build 1x to 4x the usual number of random artifacts for your next new character with random artifacts on. Each artifact appears less often by the same factor, so you get more variety without more artifacts per level.",
      min: 1,
      max: 4,
      step: 1,
      default: 1,
      unit: "x",
      requiresReload: true,
    }]);
    expect(manifest.capabilities).toContain("registry:randart-size");
  });

  it.each([2, 3, 4])("reads %sx from context.settings without a rule flag or engine access", (multiplier) => {
    const settings = Object.freeze({ "qol.randartSetSize": multiplier });
    const policies = plugin.policies({ id: "qol", flags: {}, settings })!;
    expect(policies.randartSetSize).toEqual({ multiplier });
    expect(checkApi2Policies(policies)).toBeNull();
    expect(api2PolicyEffects(policies, (capability) => manifest.capabilities?.includes(capability) === true).registrations.randartSetSize).toEqual({ multiplier });
    expect(settings).toEqual({ "qol.randartSetSize": multiplier });
  });

  it("leaves the standard policy absent at 1x or without a declared value", () => {
    for (const settings of [{}, { "qol.randartSetSize": 1 }]) {
      expect(plugin.policies({ id: "qol", flags: {}, settings })?.randartSetSize).toBeUndefined();
    }
  });
});

describe("policy tables", () => {
  const cases: readonly (readonly [flag: string, tables: readonly string[]])[] = [
    ["qol.birthOptionAnnotations", ["birthOptionAnnotations"]],
    ["qol.birthConfirmOptions", ["birthConfirmOptions"]],
    ["qol.pauseObjectFeeling", ["messagePauseAfter"]],
    ["qol.autoDig", ["walkBlockedByDiggable"]],
    ["qol.forgivingPrefFiles", ["prefErrors"]],
    ["qol.ignoreTorches", ["ignore"]],
    ["qol.ignoreLanterns", ["ignore"]],
    ["qol.miscNiceties", ["displayOptions", "messageText"]],
    ["qol.purgeQueuedInput", ["purgeInput"]],
  ];

  it("asks for exactly the tables each flag needs, and every one is a valid table", () => {
    for (const [flag, tables] of cases) {
      const policies = policiesFor({ [flag]: true });
      expect(Object.keys(policies).sort(), flag).toEqual([...tables].sort());
      expect(checkApi2Policies(policies), flag).toBeNull();
    }
  });

  it("is valid with every flag on at once", () => {
    const all = { ...allRuleFlags(), "qol.miscNiceties": true };
    const policies = policiesFor(all);
    expect(checkApi2Policies(policies)).toBeNull();
    expect(Object.keys(policies).sort()).toEqual(
      ["birthConfirmOptions", "birthOptionAnnotations", "displayOptions", "ignore", "messagePauseAfter", "messageText", "prefErrors", "purgeInput", "walkBlockedByDiggable"],
    );
  });

  it("digs without stepping and spends a full move (the fork's behaviour, kept exactly)", () => {
    expect(policiesFor({ "qol.autoDig": true }).walkBlockedByDiggable).toEqual({
      kind: "walk-blocked-by-diggable",
      attempt: "tunnel",
      energy: "move",
      step: false,
    });
  });

  it("keeps reading a pref file and reports the first 20 mistakes", () => {
    expect(policiesFor({ "qol.forgivingPrefFiles": true }).prefErrors).toEqual({
      kind: "pref-errors",
      continueAfterError: true,
      reportLimit: 20,
    });
  });

  it("ignores torches and lanterns separately", () => {
    expect(policiesFor({ "qol.ignoreTorches": true }).ignore).toEqual([{ tval: "light", kindNameContains: "Torch", ignore: true }]);
    expect(policiesFor({ "qol.ignoreLanterns": true }).ignore).toEqual([{ tval: "light", kindNameContains: "Lantern", ignore: true }]);
    expect(policiesFor({ "qol.ignoreTorches": true, "qol.ignoreLanterns": true }).ignore).toHaveLength(2);
  });

  it("turns the three display niceties on together", () => {
    expect(policiesFor({ "qol.miscNiceties": true }).displayOptions).toEqual({
      kind: "display-options",
      storeItemNameEllipsis: true,
      storeSelectionDescription: true,
      monsterListColorKey: true,
    });
  });

  it("claims F2 for a purge of three Escapes on a fresh press", () => {
    expect(policiesFor({ "qol.purgeQueuedInput": true }).purgeInput).toEqual({
      kind: "purge-input",
      trigger: "F2",
      modifiers: [],
      freshOnly: true,
      escapeCount: 3,
    });
  });

  it("rewords upstream's immobile-monster message through the game's own table walker", () => {
    const effects = api2PolicyEffects(policiesFor({ "qol.miscNiceties": true }));
    expect(effects.hooks.messageText?.("The monster can not move.")).toBe("The monster cannot move.");
    expect(effects.hooks.messageText?.("You have no room for that.")).toBe("You have no room for that.");
  });
});

describe("hooks", () => {
  it("installs abilityGained only for the activation shortcut helper", () => {
    expect(Object.keys(hooksFor({ "qol.accessibilityMacroWizard": true }))).toEqual(["abilityGained"]);
    expect(hooksFor({ "qol.accessibilityRepeatShortcuts": true })).toEqual({});
  });

  it("installs optionsChanged only for remembered settings", () => {
    expect(Object.keys(hooksFor({ "qol.rememberSettings": true }))).toEqual(["optionsChanged"]);
    expect(hooksFor({ "qol.rememberSettings": false }).optionsChanged).toBeUndefined();
  });

  it("installs levelGenerated only while No lava in town is on", () => {
    expect(engineHooksFor({ "qol.gearComparison": true })).toBeUndefined();
    const installed = engineHooksFor({ "qol.noTownLava": true });
    expect(typeof installed?.["levelGenerated"]).toBe("function");
    expect(Object.keys(installed ?? {})).toEqual(["levelGenerated"]);
  });
});

/** An in-memory store slot and the result envelope the host wraps every call in. */
function slot(initial: JsonValue | null = null): { get(): Promise<unknown>; set(v: JsonValue | null): Promise<unknown>; peek(): JsonValue | null } {
  let value = initial;
  return {
    get: () => Promise.resolve({ ok: true, value }),
    set: (v) => {
      value = v;
      return Promise.resolve({ ok: true, value: null });
    },
    peek: () => value,
  };
}

const settle = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0));

interface FakeModOptions {
  readonly flags: Readonly<Record<string, boolean>>;
  readonly newCharacter?: boolean;
  readonly prefs?: ReturnType<typeof slot>;
  readonly options?: neoCore.OptionState | null;
  readonly backupFolder?: unknown;
  readonly freeKeys?: readonly string[];
}

function fakeMod(opts: FakeModOptions) {
  const logs: string[] = [];
  const prefs = opts.prefs ?? slot();
  const register = vi.fn<ModApi2["ui"]["commands"]["register"]>(async () => ({ ok: true, value: null }));
  const registerMenu = vi.fn<ModApi2["ui"]["gameMenu"]["register"]>(async () => ({ ok: true, value: null }));
  const mount = vi.fn<ModApi2["ui"]["mount"]>(async () => ({ ok: true, value: { panelId: "x" } }));
  const bind = vi.fn<ModApi2["ui"]["keys"]["bind"]>(async () => ({ ok: true, value: null }));
  const mod = {
    meta: {
      flags: opts.flags,
      newCharacter: opts.newCharacter ?? false,
      log: (line: string) => logs.push(line),
    },
    store: { prefs },
    ui: {
      mount,
      commands: { register },
      gameMenu: { register: registerMenu },
      unmount: () => Promise.resolve({ ok: true, value: null }),
      patch: () => Promise.resolve({ ok: true, value: { panelId: "x" } }),
      keys: {
        isBindableTriggerKey: (key: string) => Promise.resolve({ ok: true, value: opts.freeKeys?.includes(key) ?? true }),
        bind,
      },
    },
    ...(opts.options === null ? {} : { engine: { state: { options: opts.options ?? new neoCore.OptionState() } } }),
    ...(opts.backupFolder ? { backupFolder: opts.backupFolder } : {}),
  } as unknown as ModApi2;
  return { mod, logs, prefs, register, registerMenu, mount, bind };
}

const automationToken = { epoch: 1, revision: 2 };
const automationGrid = { x: 4, y: 4 };

function perceivedMonster(grid: KnownGrid, visible = true): Pick<KnownMonster, "grid" | "visible" | "living"> {
  return { grid, visible, living: false };
}

function fakeAutomation({
  flags = { "qol.autofight": true },
  freeKeys,
  monsters = [perceivedMonster({ x: 5, y: 3 })],
  input = {},
  status = {},
  hp = 20,
  level = null,
  stores = [],
}: {
  flags?: FakeModOptions["flags"];
  freeKeys?: readonly string[];
  monsters?: ReturnType<typeof perceivedMonster>[];
  input?: Partial<Api2InputState>;
  status?: Partial<KnownPlayerStatus>;
  hp?: number;
  level?: KnownLevel | null;
  stores?: readonly Pick<KnownStore, "feat">[];
} = {}) {
  const fake = fakeMod({ flags, ...(freeKeys ? { freeKeys } : {}) });
  const submit = vi.fn<ModApi2["act"]["submit"]>(async () => ({ ok: true, value: null }));
  Object.assign(fake.mod, {
    view: {
      input: async () => ({ ok: true, value: { token: automationToken, phase: "play", driver: { kind: "player" }, ...input } }),
      world: async () => ({ ok: true, value: { token: automationToken, player: { grid: automationGrid, hp, hpWarning: 6, status: { timed: {}, ...status } }, monsters, level, stores } }),
    },
    act: { submit },
  });
  return { ...fake, submit };
}

describe("autofight", () => {
  it("is off by default and registers its command and F3 when enabled", async () => {
    const disabled = fakeAutomation({ flags: {} });
    await plugin.start(disabled.mod);
    expect(manifest.rules?.find((rule) => rule.flag === "qol.autofight")?.default).toBe(false);
    expect(disabled.register).not.toHaveBeenCalled();
    expect(disabled.bind).not.toHaveBeenCalled();

    const enabled = fakeAutomation();
    await plugin.start(enabled.mod);
    expect(enabled.register).toHaveBeenCalledWith("qol:autofight", "autofight", expect.any(Function));
    expect(enabled.bind).toHaveBeenCalledWith("F3", "qol:autofight");
  });

  it("keeps a taken F3 and offers the same command in the Game menu", async () => {
    const fake = fakeAutomation({ freeKeys: [] });
    await plugin.start(fake.mod);
    expect(fake.bind).not.toHaveBeenCalled();
    await fake.registerMenu.mock.calls[0]![2]();
    expect(fake.submit).toHaveBeenCalledExactlyOnceWith(automationToken, { kind: "command", command: { code: "walk", dir: 9 } });
  });

  it("bumps the first visible adjacent monster once, including undead", async () => {
    const fake = fakeAutomation({ monsters: [perceivedMonster({ x: 3, y: 4 }, false), perceivedMonster({ x: 4, y: 5 }), perceivedMonster({ x: 5, y: 5 })] });
    await plugin.start(fake.mod);
    await fake.register.mock.calls[0]![2]({});
    expect(fake.submit).toHaveBeenCalledExactlyOnceWith(automationToken, { kind: "command", command: { code: "walk", dir: 2 } });
  });

  it.each([
    [[perceivedMonster({ x: 3, y: 4 }, false)], "No hostile monster is in sight."],
    [[perceivedMonster({ x: 6, y: 4 })], "No visible hostile monster is within melee range."],
  ] as const)("reports why there is no attack for %j", async (monsters, message) => {
    const fake = fakeAutomation({ monsters: [...monsters] });
    await plugin.start(fake.mod);
    await fake.register.mock.calls[0]![2]({});
    expect(fake.submit).not.toHaveBeenCalled();
    expect(fake.mount.mock.calls[0]?.[0].root).toEqual({ type: "text", text: message });
  });

  it.each([
    { status: { timed: { CONFUSED: "Confused" } } },
    { status: { timed: { BLOODLUST: "Bloodlust" } } },
    { status: { timed: { COMMAND: "Command" } } },
    { status: { timed: { IMAGE: "Hallucinating" } } },
    { hp: 6 },
    { input: { messagePending: true } },
    { input: { running: true } },
    { input: { token: { ...automationToken, revision: 3 } } },
  ])("does not submit melee with %j", async (options) => {
    const fake = fakeAutomation(options);
    await plugin.start(fake.mod);
    await fake.register.mock.calls[0]![2]({});
    expect(fake.submit).not.toHaveBeenCalled();
  });
});

function rememberedCell(x: number, y: number, memory: Partial<KnownRememberedCell> = {}, seen = true): KnownLevelCell {
  return { x, y, visible: seen, lit: seen ? true : null, seen, glow: false, vault: false,
    remembered: { feat: 1, passable: true, featCode: "FLOOR", traps: [], objects: [], items: null, ...memory } };
}

function explorationLevel(route: readonly KnownLevelCell[], unknown: readonly KnownGrid[]): KnownLevel {
  const cells: KnownLevelCell[] = [];
  for (let y = 1; y < 9; y++) {
    for (let x = 1; x < 9; x++) {
      if (unknown.some((grid) => grid.x === x && grid.y === y)) continue;
      const cell = route.find((grid) => grid.x === x && grid.y === y);
      cells.push(cell ?? rememberedCell(x, y, { feat: 2, passable: false, featCode: "GRANITE" }));
    }
  }
  return { token: automationToken, levelId: 1, depth: 1, width: 10, height: 10, cells };
}

function fakeExplore(options: Parameters<typeof fakeAutomation>[0] = {}) {
  return fakeAutomation({ flags: { "qol.autoexplore": true }, monsters: [], ...options });
}

describe("autoexplore", () => {
  it("is off by default and binds F4 without enabling Autofight", async () => {
    const disabled = fakeExplore({ flags: {} });
    await plugin.start(disabled.mod);
    expect(manifest.rules?.find((rule) => rule.flag === "qol.autoexplore")?.default).toBe(false);
    expect(disabled.register).not.toHaveBeenCalled();
    expect(disabled.bind).not.toHaveBeenCalled();

    const enabled = fakeExplore();
    await plugin.start(enabled.mod);
    expect(enabled.register).toHaveBeenCalledExactlyOnceWith("qol:autoexplore", "autoexplore", expect.any(Function));
    expect(enabled.bind).toHaveBeenCalledExactlyOnceWith("F4", "qol:autoexplore");
  });

  it("uses the Game menu when F4 is taken and takes one step toward the nearest reachable frontier", async () => {
    const level = explorationLevel([
      rememberedCell(5, 4), rememberedCell(6, 4, {}, false),
      rememberedCell(3, 5), rememberedCell(2, 6), rememberedCell(2, 7),
    ], [{ x: 4, y: 2 }, { x: 7, y: 4 }, { x: 1, y: 8 }]);
    const fake = fakeExplore({ level, freeKeys: [] });
    await plugin.start(fake.mod);
    expect(fake.bind).not.toHaveBeenCalled();
    await fake.registerMenu.mock.calls[0]![2]();
    expect(fake.submit).toHaveBeenCalledExactlyOnceWith(automationToken, { kind: "command", command: { code: "walk", dir: 6 } });
  });

  it("takes a diagonal step toward an unknown grid that only has a remembered item", async () => {
    const level = explorationLevel([
      rememberedCell(5, 3),
      rememberedCell(6, 2, { feat: 0, featCode: "NONE", passable: false, objects: [{ sensed: true, money: false }] }),
    ], []);
    const fake = fakeExplore({ level });
    await plugin.start(fake.mod);
    await fake.register.mock.calls[0]![2]({});
    expect(fake.submit).toHaveBeenCalledExactlyOnceWith(automationToken, { kind: "command", command: { code: "walk", dir: 9 } });
  });

  it.each([
    ["a closed door", rememberedCell(6, 4, { featCode: "CLOSED", passable: false }, false)],
    ["a known trap", rememberedCell(6, 4, { traps: [{ name: "pit", index: 1, disabled: false }] })],
    ["a disabled known trap", rememberedCell(6, 4, { traps: [{ name: "pit", index: 1, disabled: true }] })],
    ["a shop entrance", rememberedCell(6, 4, { feat: 40, featCode: "STORE_CUSTOM" })],
    ["lava", rememberedCell(6, 4, { featCode: "LAVA" })],
  ])("does not follow a route through %s", async (_name, obstacle) => {
    const level = explorationLevel([rememberedCell(5, 4), obstacle], [{ x: 7, y: 4 }]);
    const fake = fakeExplore({ level, stores: [{ feat: 40 }] });
    await plugin.start(fake.mod);
    await fake.register.mock.calls[0]![2]({});
    expect(fake.submit).not.toHaveBeenCalled();
    expect(fake.mount.mock.calls[0]?.[0].root).toEqual({ type: "text", text: "No reachable unexplored area." });
  });

  it.each([
    ["remembered ground out of sight", explorationLevel([rememberedCell(5, 4, {}, false)], [{ x: 6, y: 4 }])],
    ["unknown ground", explorationLevel([], [{ x: 5, y: 4 }])],
    ["a fully explored route", explorationLevel([rememberedCell(5, 4)], [])],
    ["an ordinary map edge", explorationLevel([rememberedCell(3, 4), rememberedCell(2, 4), rememberedCell(1, 4)], [])],
  ])("reports no frontier step for %s", async (_name, level) => {
    const fake = fakeExplore({ level });
    await plugin.start(fake.mod);
    await fake.register.mock.calls[0]![2]({});
    expect(fake.submit).not.toHaveBeenCalled();
    expect(fake.mount.mock.calls[0]?.[0].root).toEqual({ type: "text", text: "No reachable unexplored area." });
  });

  it.each([
    { monsters: [perceivedMonster({ x: 5, y: 3 })] },
    { monsters: [perceivedMonster({ x: 5, y: 4 }, false)] },
    { input: { messagePending: true } },
    { hp: 6 },
  ])("does not move with %j", async (options) => {
    const level = explorationLevel([rememberedCell(5, 4)], [{ x: 6, y: 4 }]);
    const fake = fakeExplore({ level, ...options });
    await plugin.start(fake.mod);
    await fake.register.mock.calls[0]![2]({});
    expect(fake.submit).not.toHaveBeenCalled();
  });
});

/** The snapshot the game hands to `optionsChanged`, built from a real option store. */
function snapshot(options: neoCore.OptionState): Parameters<NonNullable<Api2Hooks["optionsChanged"]>>[0] {
  const s = options.snapshot();
  return { values: s.values, hitpointWarn: s.hitpointWarn, delayFactor: s.delayFactor, lazymoveDelay: s.lazymoveDelay, birth: {} };
}

describe("remember my settings", () => {
  const ON = { "qol.rememberSettings": true, "qol.rememberCheats": false };
  const WITH_CHEATS = { "qol.rememberSettings": true, "qol.rememberCheats": true };

  /** Run `start` on a live fake, then fire the capture half the way the game does. */
  async function change(
    options: neoCore.OptionState,
    flags: Record<string, boolean>,
    prefs: ReturnType<typeof slot>,
  ): Promise<void> {
    const { mod } = fakeMod({ flags, prefs });
    await plugin.start(mod);
    plugin.hooks({ id: "qol", flags , settings: {} }).optionsChanged?.(snapshot(options));
    await settle();
    plugin.stop();
  }

  it("stores what the player chose, and applies it to the next character", async () => {
    const prefs = slot();
    const first = new neoCore.OptionState();
    expect(first.get("use_sound")).toBe(false);
    first.set("use_sound", true);
    first.hitpointWarn = 7;
    first.delayFactor = 12;
    await change(first, ON, prefs);

    const next = new neoCore.OptionState();
    expect(next.get("use_sound")).toBe(false);
    const { mod, logs } = fakeMod({ flags: ON, newCharacter: true, prefs, options: next });
    await plugin.start(mod);
    plugin.stop();
    expect(next.get("use_sound")).toBe(true);
    expect(next.hitpointWarn).toBe(7);
    expect(next.delayFactor).toBe(12);
    expect(logs.some((line) => line.startsWith("restored "))).toBe(true);
  });

  it("does nothing before the game is running", async () => {
    const prefs = slot();
    const options = new neoCore.OptionState();
    options.set("use_sound", true);
    plugin.hooks({ id: "qol", flags: ON , settings: {} }).optionsChanged?.(snapshot(options));
    await settle();
    expect(prefs.peek()).toBeNull();
  });

  it("leaves a LOADED character exactly as its save had it", async () => {
    const prefs = slot();
    const first = new neoCore.OptionState();
    first.set("use_sound", true);
    await change(first, ON, prefs);

    const loaded = new neoCore.OptionState();
    const { mod } = fakeMod({ flags: ON, newCharacter: false, prefs, options: loaded });
    await plugin.start(mod);
    plugin.stop();
    expect(loaded.get("use_sound")).toBe(false);
  });

  it("never remembers a cheat or score option by default", async () => {
    const prefs = slot();
    const first = new neoCore.OptionState();
    first.set("cheat_hear", true);
    await change(first, ON, prefs);
    const stored = readRememberedSettings(prefs.peek());
    expect(stored).not.toBeNull();
    expect(Object.keys(stored!.values).some((name) => name.startsWith("cheat_") || name.startsWith("score_"))).toBe(false);

    const next = new neoCore.OptionState();
    const { mod } = fakeMod({ flags: ON, newCharacter: true, prefs, options: next });
    await plugin.start(mod);
    plugin.stop();
    expect(next.get("cheat_hear")).toBe(false);
    expect(next.anyScoreSet()).toBe(false);
  });

  it("remembers cheat options when the player asks for them", async () => {
    const prefs = slot();
    const first = new neoCore.OptionState();
    first.set("cheat_hear", true);
    await change(first, WITH_CHEATS, prefs);

    const next = new neoCore.OptionState();
    const { mod } = fakeMod({ flags: WITH_CHEATS, newCharacter: true, prefs, options: next });
    await plugin.start(mod);
    plugin.stop();
    expect(next.get("cheat_hear")).toBe(true);
  });

  it("stops applying stored cheats the moment the toggle goes off", async () => {
    const prefs = slot();
    const first = new neoCore.OptionState();
    first.set("cheat_hear", true);
    await change(first, WITH_CHEATS, prefs);

    const next = new neoCore.OptionState();
    const { mod } = fakeMod({ flags: ON, newCharacter: true, prefs, options: next });
    await plugin.start(mod);
    plugin.stop();
    expect(next.get("cheat_hear")).toBe(false);
  });

  it("never stores a birth option, because it could never apply one", async () => {
    const prefs = slot();
    const first = new neoCore.OptionState();
    await change(first, ON, prefs);
    const stored = readRememberedSettings(prefs.peek());
    expect(Object.keys(stored!.values).some((name) => name.startsWith("birth_"))).toBe(false);

    const hooks = plugin.hooks({ id: "qol", flags: ON , settings: {} });
    const { mod } = fakeMod({ flags: ON, prefs });
    await plugin.start(mod);
    hooks.optionsChanged?.({ values: { birth_randarts: true, use_sound: true }, hitpointWarn: 3, delayFactor: 0, lazymoveDelay: 0, birth: { birth_randarts: true } });
    await settle();
    plugin.stop();
    expect(Object.keys(readRememberedSettings(prefs.peek())!.values)).toEqual(["use_sound"]);
  });

  it("ignores a stored blob it does not understand", async () => {
    const prefs = slot({ v: 99, values: { use_sound: true } });
    const next = new neoCore.OptionState();
    const { mod, logs } = fakeMod({ flags: ON, newCharacter: true, prefs, options: next });
    await plugin.start(mod);
    plugin.stop();
    expect(next.get("use_sound")).toBe(false);
    expect(logs).toContain("stored settings are version 99; ignoring them");
  });

  it("survives an option name this game no longer has", async () => {
    const prefs = slot({ v: 2, options: { v: 1, values: { no_such_option: true, use_sound: true }, hitpointWarn: 4, delayFactor: 0, lazymoveDelay: 0 } });
    const next = new neoCore.OptionState();
    const { mod } = fakeMod({ flags: ON, newCharacter: true, prefs, options: next });
    await expect(plugin.start(mod)).resolves.toBeUndefined();
    plugin.stop();
    expect(next.get("use_sound")).toBe(true);
    expect(next.hitpointWarn).toBe(4);
  });

  it("says so, and changes nothing, when the mod has no access to the game's options", async () => {
    const prefs = slot({ v: 2, options: { v: 1, values: { use_sound: true }, hitpointWarn: 4, delayFactor: 0, lazymoveDelay: 0 } });
    const { mod, logs } = fakeMod({ flags: ON, newCharacter: true, prefs, options: null });
    await plugin.start(mod);
    plugin.stop();
    expect(logs.some((line) => line.includes("gap QOL-1"))).toBe(true);
  });

  it("restores nothing when the toggle is off", async () => {
    const prefs = slot({ v: 2, options: { v: 1, values: { use_sound: true }, hitpointWarn: 4, delayFactor: 0, lazymoveDelay: 0 } });
    const next = new neoCore.OptionState();
    const { mod } = fakeMod({ flags: { "qol.rememberSettings": false }, newCharacter: true, prefs, options: next });
    await plugin.start(mod);
    plugin.stop();
    expect(next.get("use_sound")).toBe(false);
  });

  it("brings a pre-versioned preference blob forward and drops what moved out", () => {
    const old = { v: 1, values: { use_sound: true }, hitpointWarn: 5, delayFactor: 1, lazymoveDelay: 0, display: { zoom: 2 } };
    const migrated = plugin.prefs.migrate(old as unknown as JsonValue, 0) as { v: number; options?: unknown; display?: unknown };
    expect(migrated.v).toBe(2);
    expect(migrated.options).toEqual({ v: 1, values: { use_sound: true }, hitpointWarn: 5, delayFactor: 1, lazymoveDelay: 0 });
    expect(migrated.display).toBeUndefined();
    expect(plugin.prefs.migrate({ nonsense: true }, 0)).toBeNull();
    expect(readHideRepeatShortcuts(plugin.prefs.migrate({ v: 2, hideRepeatShortcuts: true }, 0))).toBe(true);
  });
});

describe("cloud backup folder", () => {
  const action = plugin.actions[0]!;

  function folder(overrides: Record<string, unknown> = {}) {
    const written: { name: string; text: string }[] = [];
    let listener: ((file: { name: string; text: string }) => void) | undefined;
    const backupFolder = {
      choose: vi.fn(() => Promise.resolve({ ok: true, value: "Dropbox" })),
      list: vi.fn(() => Promise.resolve({ ok: true, value: [] })),
      write: vi.fn((name: string, text: string) => {
        written.push({ name, text });
        return Promise.resolve({ ok: true, value: true });
      }),
      onSave: vi.fn((fn: (file: { name: string; text: string }) => void) => {
        listener = fn;
        return Promise.resolve({ ok: true, value: { id: "s" } });
      }),
      ...overrides,
    };
    return { backupFolder, written, save: (file: { name: string; text: string }) => listener?.(file) };
  }

  it("registers the Game-menu picker", () => {
    expect(plugin.actions).toHaveLength(1);
    expect(action).toMatchObject({ menu: "core:game-menu", action: "choose-backup-folder", label: "Choose cloud-backup folder..." });
  });

  it("writes every save the game makes into the chosen folder", async () => {
    const f = folder();
    const { mod } = fakeMod({ flags: {}, backupFolder: f.backupFolder });
    await plugin.start(mod);
    plugin.stop();
    f.save({ name: "hero.sav", text: "data" });
    expect(f.written).toEqual([{ name: "hero.sav", text: "data" }]);
  });

  it("does not subscribe on a host with no backup folder", async () => {
    const { mod, logs } = fakeMod({ flags: {} });
    await expect(plugin.start(mod)).resolves.toBeUndefined();
    plugin.stop();
    expect(logs).toEqual([]);
  });

  it("names the folder after a pick, and counts the characters already there (#24)", async () => {
    const f = folder({
      list: vi.fn(() =>
        Promise.resolve({
          ok: true,
          value: [
            { name: "a.sav", lineage: "L1", characterName: "A", level: 3 },
            { name: "b.sav", characterName: "B", level: 1 },
            { name: "c.sav", lineage: "L3", characterName: "C", level: 9 },
          ],
        }),
      ),
    });
    const { mod, logs } = fakeMod({ flags: {}, backupFolder: f.backupFolder });
    await action.run(mod);
    expect(logs).toEqual(['Using backup folder "Dropbox" (2 characters already there).']);
  });

  it("names the folder alone when it is empty", async () => {
    const f = folder();
    const { mod, logs } = fakeMod({ flags: {}, backupFolder: f.backupFolder });
    await action.run(mod);
    expect(logs).toEqual(['Using backup folder "Dropbox".']);
  });

  it("says nothing for a cancelled pick, and contains a rejected one", async () => {
    const cancelled = folder({ choose: vi.fn(() => Promise.resolve({ ok: true, value: null })) });
    const first = fakeMod({ flags: {}, backupFolder: cancelled.backupFolder });
    await action.run(first.mod);
    expect(first.logs).toEqual([]);

    const rejected = folder({ choose: vi.fn(() => Promise.reject(new Error("no picker"))) });
    const second = fakeMod({ flags: {}, backupFolder: rejected.backupFolder });
    await expect(action.run(second.mod)).resolves.toBeUndefined();
  });

  it("reports a host that cannot choose, instead of a dead row doing nothing", async () => {
    const { mod, logs } = fakeMod({ flags: {} });
    await action.run(mod);
    expect(logs).toEqual(["this host cannot choose a backup folder"]);
  });
});

describe("teardown", () => {
  it("closes both shortcut panels when the mod stops", async () => {
    const unmount = vi.fn(() => Promise.resolve({ ok: true, value: null }));
    const { mod } = fakeMod({
      flags: { "qol.accessibilityRepeatShortcuts": true },
    });
    (mod.ui as { unmount: unknown }).unmount = unmount;
    await plugin.start(mod);
    plugin.stop();
    expect(unmount).toHaveBeenCalledWith("repeated-action-shortcuts");
  });
});


describe("gear menu registration", () => {
  function modFor(flags: Record<string, boolean>) {
    const { mod } = fakeMod({ flags });
    const menu = vi.fn(async () => ({ ok: true, value: null }));
    const command = vi.fn(async () => ({ ok: true, value: null }));
    return { mod: { ...mod, ui: { ...mod.ui, gameMenu: { register: menu }, commands: { register: command } } } as ModApi2, menu, command };
  }

  it("adds loadout and comparison rows and commands only for their flags", async () => {
    const h = modFor({ "qol.loadouts": true, "qol.gearComparison": true });
    await plugin.start(h.mod);
    expect(h.menu.mock.calls.map((call) => (call as unknown[])[0])).toEqual(["compare-gear", "loadouts"]);
    const commandIds = h.command.mock.calls.map((call) => (call as unknown[])[0]);
    expect(commandIds).toEqual(["qol:compare-gear", "qol:loadouts", "qol:cancel-loadout"]);
    for (const id of commandIds) expect(id).toMatch(/^qol:[a-z][a-z0-9-]*$/);
    plugin.stop();
  });

  it("adds no gear rows or commands when their settings are off", async () => {
    const h = modFor({}); await plugin.start(h.mod);
    expect(h.menu).not.toHaveBeenCalled(); expect(h.command).not.toHaveBeenCalled(); plugin.stop();
  });
});
