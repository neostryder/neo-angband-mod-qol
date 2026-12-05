import type { KnownMonster, KnownPlayer, KnownWorldData, ModApi2 } from "@rpgm-tools/neo-angband-mod-sdk";
import { bindRepeatShortcut } from "./repeat-shortcuts";

const PANEL = "automation-status";
const DIRECTIONS = [
  { dx: 0, dy: 1, dir: 2 }, { dx: 0, dy: -1, dir: 8 }, { dx: 1, dy: 0, dir: 6 }, { dx: -1, dy: 0, dir: 4 },
  { dx: 1, dy: 1, dir: 3 }, { dx: -1, dy: 1, dir: 1 }, { dx: 1, dy: -1, dir: 9 }, { dx: -1, dy: -1, dir: 7 },
];

type ChooseStep = (world: KnownWorldData, player: KnownPlayer, monsters: readonly KnownMonster[]) => number | string;

function fightStep(_world: KnownWorldData, player: KnownPlayer, monsters: readonly KnownMonster[]): number | string {
  const target = monsters.find((monster) => monster.visible);
  if (!target) return "No hostile monster is in sight.";
  const dx = target.grid.x - player.grid.x;
  const dy = target.grid.y - player.grid.y;
  if (Math.max(Math.abs(dx), Math.abs(dy)) !== 1) return "No visible hostile monster is within melee range.";
  // move_player calls py_attack when a normal walk reaches the visible adjacent monster.
  return (1 - dy) * 3 + dx + 2;
}

function exploreStep({ level, stores }: KnownWorldData, player: KnownPlayer, monsters: readonly KnownMonster[]): number | string {
  if (monsters.some((monster) => monster.visible)) return "A monster is in sight.";
  if (!level || !stores) return "The remembered map is unavailable.";

  const { width, height } = level;
  const index = (x: number, y: number): number => y * width + x;
  const inside = (x: number, y: number): boolean => x > 0 && y > 0 && x < width - 1 && y < height - 1;
  // A remembered item alone gives a grid no terrain, so it can still border the route.
  const cells = new Map(level.cells.filter((cell) => cell.remembered.feat !== 0).map((cell) => [index(cell.x, cell.y), cell]));
  const shops = new Set(stores.map((store) => store.feat));
  const occupied = new Set(monsters.map(({ grid }) => index(grid.x, grid.y)));
  const queue = [{ ...player.grid, firstDir: 0 }];
  const visited = new Set([index(player.grid.x, player.grid.y)]);

  // prepare_pfdistances searches eight neighbors in memory. Frontier routes only need untrapped, passable terrain.
  for (let head = 0; head < queue.length; head++) {
    const { x, y, firstDir } = queue[head]!;
    if (firstDir && DIRECTIONS.some(({ dx, dy }) => inside(x + dx, y + dy) && !cells.has(index(x + dx, y + dy)))) {
      return firstDir;
    }
    for (const { dx, dy, dir } of DIRECTIONS) {
      const nextX = x + dx;
      const nextY = y + dy;
      if (!inside(nextX, nextY)) continue;
      const key = index(nextX, nextY);
      if (visited.has(key) || occupied.has(key)) continue;
      const cell = cells.get(key);
      // A stale door or shop entrance could turn the next walk into a different action.
      if (!cell?.remembered.passable || (!firstDir && !cell.seen)) continue;
      const { feat, featCode, traps } = cell.remembered;
      if (traps.length || shops.has(feat) || featCode === "LAVA") continue;
      visited.add(key);
      queue.push({ x: nextX, y: nextY, firstDir: firstDir || dir });
    }
  }
  return "No reachable unexplored area.";
}

async function showStatus(mod: ModApi2, title: string, text: string): Promise<void> {
  const shown = await mod.ui.mount({ id: PANEL, title, modal: false, root: { type: "text", text } });
  if (!shown.ok) mod.meta.log(text);
}

async function runStep(mod: ModApi2, title: string, choose: ChooseStep): Promise<void> {
  const input = await mod.view.input();
  if (!input.ok || input.value.phase !== "play" || input.value.driver.kind !== "player" ||
      input.value.prompt || input.value.messagePending || input.value.running || input.value.repeating || input.value.resting?.active) return;
  const result = await mod.view.world();
  if (!result.ok) return;
  const { player, monsters, token } = result.value;
  if (!player || !monsters || player.dead || token.epoch !== input.value.token.epoch || token.revision !== input.value.token.revision) return;
  const { timed, stun } = player.status;
  if (timed.CONFUSED || timed.IMAGE || timed.PARALYZED || timed.COMMAND || timed.BLOODLUST || stun === "Knocked Out") {
    return showStatus(mod, title, "You cannot control your actions safely.");
  }
  if (player.hp <= player.hpWarning) return showStatus(mod, title, "Your health is too low.");

  const step = choose(result.value, player, monsters);
  if (typeof step === "string") return showStatus(mod, title, step);
  const sent = await mod.act.submit(token, { kind: "command", command: { code: "walk", dir: step } });
  if (sent.ok) void mod.ui.unmount(PANEL);
  else mod.meta.log(sent.message);
}

async function registerAutomation(mod: ModApi2, action: string, title: string, trigger: string, choose: ChooseStep): Promise<void> {
  const id = `qol:${action}`;
  const run = (): Promise<void> => runStep(mod, title, choose);
  const command = await mod.ui.commands.register(id, action, run);
  if (!command.ok) mod.meta.log(command.message);
  else await bindRepeatShortcut(mod.ui.keys, trigger, id);
  const menu = await mod.ui.gameMenu.register(action, title, run);
  if (!menu.ok) mod.meta.log(menu.message);
}

export async function startAutofight(mod: ModApi2): Promise<void> {
  await registerAutomation(mod, "autofight", "Autofight", "F3", fightStep);
}

export async function startAutoexplore(mod: ModApi2): Promise<void> {
  await registerAutomation(mod, "autoexplore", "Autoexplore", "F4", exploreStep);
}
