import { Character, type CharacterConfig } from "../Character/Character";
import { Sprite } from "../Graphics/Sprite";
import { Tilemap } from "../World/Tilemap";
import { TilemapSystem } from "../World/TilemapSystem";
import type { SpellConfig } from "../Magic/Spell";
import { SpellSystem } from "../Magic/SpellSystem";
import { CombatSystem } from "../Combat/CombatSystem";
import { GameEventBus } from "./GameEventBus";
import { GameEngine } from "./GameEngine";
import { loadImage } from "./Types";
export class GameContext {
  private constructor(
    readonly world: TilemapSystem,
    readonly eventBus: GameEventBus,
    readonly spellSystem: SpellSystem,
    readonly combatSystem: CombatSystem,
    readonly engine: GameEngine,
    readonly player: Character,
  ) {}
  static async create(
    canvas: HTMLCanvasElement,
    mapUrl: string,
    configs: (CharacterConfig & { image: string })[],
    spells: SpellConfig[],
    playerId = "player",
  ) {
    const world = new TilemapSystem(await Tilemap.load(mapUrl));
    const events = new GameEventBus();
    const spellSystem = new SpellSystem(spells, events);
    for (const spawn of world.map.spawns()) {
      const config = configs.find((c) => c.id === spawn.id);
      if (!config) throw Error(`Unknown character ${spawn.id}`);
      world.add(
        new Character(
          config,
          new Sprite(await loadImage(config.image), spawn.position),
        ),
      );
    }
    const player = world.characters.find((c) => c.id === playerId);
    if (!player) throw Error("Missing player spawn");
    return new GameContext(
      world,
      events,
      spellSystem,
      new CombatSystem(spellSystem, events, () => world.characters),
      new GameEngine(canvas, world, player),
      player,
    );
  }
}
