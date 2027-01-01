import { GameContext } from "../Core/GameContext";
import { Character } from "../Character/Character";
import { RaceType, ClassType } from "../Character/CharacterTypes";
import { Faction } from "../Character/Character";
import { CharacterConfigRegistry } from "../Character/CharacterConfigRegistry";
import type { CharacterDefinition } from "../Character/MapCharacterConfig";
import type { MapCharacterConfig } from "./MapCharacterConfig";
// import type { MapCharacterConfig } from "../Character/MapCharacterConfig";
import type { CharacterFactory } from "../Character/CharacterFactory";
import type { MapCharacterSpawn } from "../World/Tilemap/Objects/MapCharacterSpawn";
import type { RaceProvider } from "../Character/CharacterCreationAdapter";
import { type CharacterClassProvider, CharacterProvider } from "../Character/CharacterProvider";
import type { CharacterCreationStrategy } from "../Character/CharacterCreationStrategy";
import type { CharacterInitializer } from "../Character/CharacterInitializer";
import { DeferredCharacterFactory } from "../Character/DeferredCharacterFactory";

// ======================================================
// Service options
// ======================================================
export interface CharacterServiceOptions {
    readonly raceProvider: RaceProvider;
    readonly classProvider: CharacterClassProvider;
    readonly defaultStrategy: CharacterCreationStrategy;
    readonly initializer?: CharacterInitializer;
    readonly definitions?: readonly CharacterDefinition[];

    readonly configureProvider?: (
        provider: CharacterProvider
    ) => void;
}

// ======================================================
// Player definition
// ======================================================

export const playerConfig: CharacterDefinition = {
    id: "player",
    spriteId: "player",
    name: "Aeris",
    race: RaceType.ELF,
    characterClass: ClassType.MAGE,
    faction: Faction.Player,
    level: 1,
    direction: "down",
    spells: [
        "fireball",
        "lightningBolt"
    ]
};


// ======================================================
// Enemy definitions
// ======================================================

export const goblinConfig: CharacterDefinition = {
    id: "goblin",
    spriteId: "goblin",
    name: "Goblin",
    race: RaceType.GOBLIN,
    characterClass: ClassType.WARRIOR,
    faction: Faction.Enemy,
    level: 1,
    direction: "down",
    spells: []
};


export const orcConfig: CharacterDefinition = {
    id: "orc",
    spriteId: "orc",
    name: "Orc",
    race: RaceType.ORC,
    characterClass: ClassType.WARRIOR,
    faction: Faction.Enemy,
    level: 3,
    direction: "down",
    spells: []
};


// ======================================================
// NPC definitions
// ======================================================

export const merchantConfig: CharacterDefinition = {
    id: "merchant",
    spriteId: "merchant",
    name: "Merchant",
    race: RaceType.HUMAN,
    characterClass: ClassType.WARRIOR,
    faction: Faction.Neutral,
    level: 1,
    direction: "down",
    spells: []
};


export const guardConfig: CharacterDefinition = {
    id: "guard",
    spriteId: "guard",
    name: "Town Guard",
    race: RaceType.HUMAN,
    characterClass: ClassType.WARRIOR,
    faction: Faction.Neutral,
    level: 5,
    direction: "down",
    spells: []
};

export const villagerConfig: CharacterDefinition = {
    id: "villager",
    name: "Villager",
    race: RaceType.HUMAN,
    characterClass: ClassType.WARRIOR,
    faction: Faction.Neutral,
    spriteId: "villager",
    level: 1,
    direction: "down",
    spells: []
};

export const farmerConfig: CharacterDefinition = {
    ...villagerConfig,
    id: "farmer",
    name: "Farmer",
    spriteId: "villager"
};

export const blacksmithConfig: CharacterDefinition = {
    ...villagerConfig,
    id: "blacksmith",
    name: "Blacksmith",
    spriteId: "villager"
};

export const innkeeperConfig: CharacterDefinition = {
    ...villagerConfig,
    id: "innkeeper",
    name: "Innkeeper",
    spriteId: "villager"
};

export const potionMasterConfig: CharacterDefinition = {
    ...villagerConfig,
    id: "potionmaster",
    name: "Potion Master",
    spriteId: "villager"
};

export const majorConfig: CharacterDefinition = {
    ...villagerConfig,
    id: "major",
    name: "Major",
    spriteId: "villager"
};

export const armsDealerConfig: CharacterDefinition = {
    ...villagerConfig,
    id: "arms",
    name: "Arms Dealer",
    spriteId: "villager"
};

// ======================================================
// Character definition collection
// ======================================================

export const CharacterDefinitions: readonly CharacterDefinition[] = [
        playerConfig,
        goblinConfig,
        orcConfig,
        merchantConfig,
        guardConfig,
        villagerConfig,
        blacksmithConfig,
        farmerConfig,
        innkeeperConfig,
        potionMasterConfig,
        majorConfig,
        armsDealerConfig
    ];


// ======================================================
// Character creation contract
// ======================================================

export interface CharacterCreationService {
    createCharacter(
        config: MapCharacterConfig
    ): Character;
}


// ======================================================
// Character services
// ======================================================

export interface CharacterServices {
    readonly characterRegistry: CharacterConfigRegistry<CharacterDefinition>;
    readonly characterFactory: DeferredCharacterFactory;

    readonly configureSpawn: (
        definition: CharacterDefinition,
        spawn: MapCharacterSpawn
    ) => MapCharacterConfig;

    initialize(game: GameContext): void;
    getProvider(): CharacterProvider;
}

// ======================================================
// Create character registry
// ======================================================
export function createCharacterRegistry(
    definitions: readonly CharacterDefinition[] = CharacterDefinitions
): CharacterConfigRegistry<CharacterDefinition> {
    const registry = new CharacterConfigRegistry<CharacterDefinition>();

    for (const definition of definitions) {
        registry.register(
            definition.id,
            definition
        );
    }

    return registry;
}


// ======================================================
// Configure map character spawn
// ======================================================
export function configureSpawn(
    definition: CharacterDefinition,
    spawn: MapCharacterSpawn
): MapCharacterConfig {
    return {
        ...definition,

        // Replace the definition ID with the
        // unique character instance ID.
        id: spawn.id,
        characterId: definition.id,

        // Create an independent position object.
        position: {
            x: spawn.position.x,
            y: spawn.position.y
        },

        // The map spawn direction takes precedence.
        direction:
            spawn.direction ??
            definition.direction ??
            "down",

        spriteId: definition.spriteId,

        // Copy the spell collection.
        spells: [...(definition.spells ?? [])]
    };
}


// ======================================================
// Character factory adapter
// ======================================================

export class MapCharacterFactory implements CharacterFactory<MapCharacterConfig, Character> {
    constructor(
        private readonly creationService: CharacterCreationService
    ) {}

    public createMapCharacter(
        config: MapCharacterConfig
    ): Character {
        return this.creationService.createCharacter(
            config
        );
    }
}


// ======================================================
// Create character services
// ======================================================

export function createCharacterServices(
    options: CharacterServiceOptions
): CharacterServices {
    const characterRegistry =
        createCharacterRegistry(
            options.definitions ?? CharacterDefinitions
        );

    const characterFactory =
        new DeferredCharacterFactory();

    let provider: CharacterProvider | undefined;

    return {
        characterRegistry,
        characterFactory,

        configureSpawn,

        initialize(game: GameContext): void {

            if (provider) {

                throw new Error(
                    "Character services already initialized."
                );
            }

            const instance = new CharacterProvider({

                spellCastingSystem:
                    game.spellCastingSystem,

                spellFactory:
                    game.spellFactory,

                raceProvider:
                    options.raceProvider,

                classProvider:
                    options.classProvider,

                defaultStrategy:
                    options.defaultStrategy,

                ...(options.initializer
                    ? { initializer: options.initializer }
                    : {})
            });

            options.configureProvider?.(instance);

            characterFactory.initialize(instance);

            provider = instance;
        },

        getProvider(): CharacterProvider {

            if (!provider) {

                throw new Error(
                    "Character services not initialized."
                );
            }

            return provider;
        }
    };
}




// import { GameContext } from "../Core/GameContext";
// import { Character } from "../Character/Character";
// import { RaceType, ClassType } from "../Character/CharacterTypes";
// import { Faction } from "../Character/Character";
// import { CharacterConfigRegistry } from "../Character/CharacterConfigRegistry";
// import type { CharacterDefinition } from "../Character/MapCharacterConfig";
// // import type { MapCharacterConfig } from "../Character/MapCharacterConfig";
// import type { MapCharacterConfig } from "./MapCharacterConfig";
// import type { CharacterFactory } from "../Character/CharacterFactory";
// import type { MapCharacterSpawn } from "../World/Tilemap/Objects/MapCharacterSpawn";
// import type { RaceProvider } from "../Character/CharacterCreationAdapter";
// import { type CharacterClassProvider, CharacterProvider } from "../Character/CharacterProvider";
// import type { CharacterCreationStrategy } from "../Character/CharacterCreationStrategy";
// import type { CharacterInitializer } from "../Character/CharacterInitializer";
// import { DeferredCharacterFactory } from "../Character/DeferredCharacterFactory";

// // ======================================================
// // Service options
// // ======================================================
// export interface CharacterServiceOptions {
//     readonly raceProvider: RaceProvider;
//     readonly classProvider: CharacterClassProvider;
//     readonly defaultStrategy: CharacterCreationStrategy;
//     readonly initializer?: CharacterInitializer;
//     readonly definitions?: readonly CharacterDefinition[];

//     readonly configureProvider?: (
//         provider: CharacterProvider
//     ) => void;
// }

// // ======================================================
// // Player definition
// // ======================================================

// export const playerConfig: CharacterDefinition = {
//     id: "player",
//     name: "Aeris",
//     race: RaceType.ELF,
//     characterClass: ClassType.MAGE,
//     faction: Faction.Player,
//     level: 1,
//     direction: "down",
//     spells: [
//         "fireball",
//         "lightningBolt"
//     ]
// };


// // ======================================================
// // Enemy definitions
// // ======================================================

// export const goblinConfig: CharacterDefinition = {
//     id: "goblin",
//     name: "Goblin",
//     race: RaceType.GOBLIN,
//     characterClass: ClassType.WARRIOR,
//     faction: Faction.Enemy,
//     level: 1,
//     direction: "down",
//     spells: []
// };


// export const orcConfig: CharacterDefinition = {
//     id: "orc",
//     name: "Orc",
//     race: RaceType.ORC,
//     characterClass: ClassType.WARRIOR,
//     faction: Faction.Enemy,
//     level: 3,
//     direction: "down",
//     spells: []
// };


// // ======================================================
// // NPC definitions
// // ======================================================

// export const merchantConfig: CharacterDefinition = {
//     id: "merchant",
//     name: "Merchant",
//     race: RaceType.HUMAN,
//     characterClass: ClassType.WARRIOR,
//     faction: Faction.Neutral,
//     level: 1,
//     direction: "down",
//     spells: []
// };


// export const guardConfig: CharacterDefinition = {
//     id: "guard",
//     name: "Town Guard",
//     race: RaceType.HUMAN,
//     characterClass: ClassType.WARRIOR,
//     faction: Faction.Neutral,
//     level: 5,
//     direction: "down",
//     spells: []
// };


// // ======================================================
// // Character definition collection
// // ======================================================

// export const CharacterDefinitions: readonly CharacterDefinition[] = [
//         playerConfig,
//         goblinConfig,
//         orcConfig,
//         merchantConfig,
//         guardConfig
//     ];


// // ======================================================
// // Character creation contract
// // ======================================================

// export interface CharacterCreationService {
//     createCharacter(
//         config: MapCharacterConfig
//     ): Character;
// }


// // ======================================================
// // Character services
// // ======================================================

// export interface CharacterServices {
//     readonly characterRegistry: CharacterConfigRegistry<CharacterDefinition>;
//     readonly characterFactory: DeferredCharacterFactory;

//     readonly configureSpawn: (
//         definition: CharacterDefinition,
//         spawn: MapCharacterSpawn
//     ) => MapCharacterConfig;

//     initialize(game: GameContext): void;
//     getProvider(): CharacterProvider;
// }

// // ======================================================
// // Create character registry
// // ======================================================
// export function createCharacterRegistry(
//     definitions: readonly CharacterDefinition[] = CharacterDefinitions
// ): CharacterConfigRegistry<CharacterDefinition> {
//     const registry = new CharacterConfigRegistry<CharacterDefinition>();

//     for (const definition of definitions) {
//         registry.register(
//             definition.id,
//             definition
//         );
//     }

//     return registry;
// }


// // ======================================================
// // Configure map character spawn
// // ======================================================
// export function configureSpawn(
//     definition: CharacterDefinition,
//     spawn: MapCharacterSpawn
// ): MapCharacterConfig {
//     return {
//         ...definition,

//         // Replace the definition ID with the
//         // unique character instance ID.
//         id: spawn.id,
//         characterId: definition.id,

//         // Create an independent position object.
//         position: {
//             x: spawn.position.x,
//             y: spawn.position.y
//         },

//         // The map spawn direction takes precedence.
//         direction:
//             spawn.direction ??
//             definition.direction ??
//             "down",

//         spriteId: definition.spriteId,

//         // Copy the spell collection.
//         spells: [...(definition.spells ?? [])]
//     };
// }


// // ======================================================
// // Character factory adapter
// // ======================================================

// export class MapCharacterFactory implements CharacterFactory<MapCharacterConfig, Character> {
//     constructor(
//         private readonly creationService: CharacterCreationService
//     ) {}

//     public createMapCharacter(
//         config: MapCharacterConfig
//     ): Character {
//         return this.creationService.createCharacter(
//             config
//         );
//     }
// }


// // ======================================================
// // Create character services
// // ======================================================

// export function createCharacterServices(
//     options: CharacterServiceOptions
// ): CharacterServices {
//     const characterRegistry =
//         createCharacterRegistry(
//             options.definitions ?? CharacterDefinitions
//         );

//     const characterFactory =
//         new DeferredCharacterFactory();

//     let provider: CharacterProvider | undefined;

//     return {
//         characterRegistry,
//         characterFactory,

//         configureSpawn,

//         initialize(game: GameContext): void {

//             if (provider) {

//                 throw new Error(
//                     "Character services already initialized."
//                 );
//             }

//             const instance = new CharacterProvider({

//                 spellCastingSystem:
//                     game.spellCastingSystem,

//                 spellFactory:
//                     game.spellFactory,

//                 raceProvider:
//                     options.raceProvider,

//                 classProvider:
//                     options.classProvider,

//                 defaultStrategy:
//                     options.defaultStrategy,

//                 ...(options.initializer
//                     ? { initializer: options.initializer }
//                     : {})
//             });

//             options.configureProvider?.(instance);

//             characterFactory.initialize(instance);

//             provider = instance;
//         },

//         getProvider(): CharacterProvider {

//             if (!provider) {

//                 throw new Error(
//                     "Character services not initialized."
//                 );
//             }

//             return provider;
//         }
//     };
// }
