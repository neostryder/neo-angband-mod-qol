import type { KnownMonster, KnownPlayer, KnownWorldData, ModApi2 } from "@rpgm-tools/neo-angband-mod-sdk";
import { bindRepeatShortcut } from "./repeat-shortcuts";

const PANEL = "automation-status";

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
