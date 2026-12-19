import { Character, Faction, type CharacterConfig } from '../Character/Character';
import { Sprite } from '../Graphics/Sprite';
import { Tilemap } from '../World/Tilemap';
import { TilemapSystem } from '../World/TilemapSystem';
// import type { SpellConfig } from '../Magic/Spell';
// import { SpellSystem } from '../Magic/SpellSystem';
import type { SpellConfig } from '../Magic/SpellConfig';
import { SpellCastingSystem } from '../Magic/Systems/SpellCastingSystem';
import { CombatSystem } from '../Combat/CombatSystem';
import { GameEventBus } from './GameEventBus';
import { GameEngine } from './GameEngine';
import { loadImage } from './Types';
import { GameClock } from './GameClock';
import { WorldSpellTargetingSystem } from '../Magic/Systems/WorldSpellTargetingSystem';
import type { SpellTargetingSystem } from '../Magic/Systems/SpellTargetingSystem';
import { SpellFactory } from '../Magic/Factories/SpellFactory';
import { SpellEffectFactory } from '../Magic/Factories/SpellEffectFactory';
import { DamageSpellCreator } from '../Magic/Factories/Creators/DamageSpellCreator';
import { AoESpellCreator } from '../Magic/Factories/Creators/AoESpellCreator';
import { DoTSpellCreator } from '../Magic/Factories/Creators/DoTDamageSpell';
import { ComboSpellCreator } from '../Magic/Factories/Creators/ComboSpellCreator';
import { CompositeSpellCreator } from '../Magic/Factories/Creators/CompositeSpellCreator';
import type { Vector2 } from '../Graphics/SpriteTypes';

export class GameContext {
    public readonly characters: Character[] = [];
    public readonly eventBus: GameEventBus;
    public readonly clock: GameClock;
    public readonly targetingSystem: SpellTargetingSystem;
    public readonly spellCastingSystem: SpellCastingSystem;
    public readonly spellFactory: SpellFactory;
    public readonly engine: GameEngine;

    constructor(spellConfigs: readonly SpellConfig[]) {
        this.eventBus = new GameEventBus();

        this.clock = new GameClock();

        this.targetingSystem =
            new WorldSpellTargetingSystem(
                this.characters
            );

        this.spellCastingSystem =
            new SpellCastingSystem(
                this.eventBus,
                this.targetingSystem,
                this.clock
            );

        const effectFactory = new SpellEffectFactory();

        this.spellFactory = new SpellFactory(spellConfigs)
            .register("damage", new DamageSpellCreator())
            .register("aoe", new AoESpellCreator())
            .register("dot", new DoTSpellCreator())
            .register(
                "combo",
                new ComboSpellCreator(effectFactory)
            )
            .register(
                "composite",
                new CompositeSpellCreator(effectFactory)
            );

        this.engine = new GameEngine(
            this.clock,
            this.characters
        );
    }

    createCharacter(
        config: CharacterConfig,
		sprite: Sprite,
    ): Character {
		const character = new Character(
			config,
			sprite,
			this.spellCastingSystem
		)
		// config, new Sprite(await loadImage(config.image), spawn.position), castingSystem
        // const character = new Character(
        //     name,
        //     this.spellCastingSystem
        // );

        // character.faction = faction;
        // character.position = { ...position };

        this.characters.push(character);

        return character;
    }

    removeCharacter(character: Character): void {
        const index = this.characters.indexOf(character);

        if (index !== -1) {
            this.characters.splice(index, 1);
        }
    }

    start(): void {
        this.engine.start();
    }

    stop(): void {
        this.engine.stop();
    }
}

// export class GameContext {
// 	private constructor(
// 		readonly world: TilemapSystem,
// 		readonly eventBus: GameEventBus,
// 		readonly spellCastingSystem: SpellCastingSystem,
// 		// readonly spellSystem: SpellSystem,
// 		readonly combatSystem: CombatSystem,
// 		readonly engine: GameEngine,
// 		readonly player: Character,
// 	) {}

//   	static async create(
// 		canvas: HTMLCanvasElement,
// 		mapUrl: string,
// 		configs: (CharacterConfig & { image: string })[],
// 		spells: SpellConfig[],
// 		playerId = 'player',
//   	) {
// 		const world = new TilemapSystem(await Tilemap.load(mapUrl));
// 		const events = new GameEventBus();
// 		// const spellSystem = new SpellSystem(spells, events);

// 		const castingSystem = new SpellCastingSystem(events);

// 		for (const spawn of world.map.spawns()) {
// 			const config = configs.find((c) => c.id === spawn.id);

// 			if (!config) throw Error(`Unknown character ${spawn.id}`);

// 			world.add(new Character(config, new Sprite(await loadImage(config.image), spawn.position), castingSystem));
// 		}

// 		const player = world.characters.find((c) => c.id === playerId);
// 		if (!player) throw Error('Missing player spawn');

// 		return new GameContext(
// 			world,
// 			events,
// 			castingSystem,
// 			new CombatSystem(events, () => world.characters),
// 			// new CombatSystem(castingSystem, events, () => world.characters),
// 			new GameEngine(canvas, world, player),
// 			player,
// 		);
//   	}
// }
