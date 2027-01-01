import type { Character } from "./Character";
import type { RaceType, ClassType } from "./CharacterTypes";
import type {
    Race
} from "./Race";

import type {
    CharacterClass
} from "./CharacterClass";

import type { Faction } from "./Character";
import type {
    MapCharacterConfig,
    CharacterDirection
} from "./MapCharacterConfig";

import type {
    CharacterCreationRequest
} from "./CharacterCreationRequest";

import type {
    CharacterCreationStrategy,
    CharacterCreationContext
} from "./CharacterCreationStrategy";

import type {
    CharacterInitializer,
    CharacterInitializationContext
} from "./CharacterInitializer";

import { SpellInitializer } from "../Magic/SpellInitializer";
import {
    CompositeCharacterInitializer
} from "./CharacterInitializer";

import type {
    CharacterFactory
} from "./CharacterSpawnAdapter";
import type { Vector2 } from "../Graphics/SpriteTypes";
import type { SpellCastingSystem } from "../Magic/Systems/SpellCastingSystem";
import type { SpellFactory } from "../Magic/Factories/SpellFactory";



// ======================================================
// Registry contracts
// ======================================================

export interface RaceProvider {

    get(type: RaceType): Race;
}

export interface CharacterClassProvider {

    get(type: ClassType): CharacterClass;
}


// ======================================================
// Character creation options
// ======================================================

export interface CharacterCreationOptions {

    /** Defaults to the instance ID for direct creation only. */
    readonly spriteId?: string;

    readonly level?: number;

    readonly direction?: CharacterDirection;

    readonly spells?: readonly string[];
}


// ======================================================
// Character provider dependencies
// ======================================================

export interface CharacterProviderDependencies {

    readonly spellCastingSystem: SpellCastingSystem;

    readonly spellFactory: SpellFactory;

    readonly raceProvider: RaceProvider;

    readonly classProvider: CharacterClassProvider;

    readonly defaultStrategy: CharacterCreationStrategy;

    readonly initializer?: CharacterInitializer;
}


// ======================================================
// CharacterProvider
// ======================================================

export class CharacterProvider implements
    CharacterFactory<MapCharacterConfig, Character> {

    private readonly strategies =
        new Map<Faction, CharacterCreationStrategy>();

    private readonly creationContext:
        CharacterCreationContext;

    private readonly initializationContext:
        CharacterInitializationContext;

    private readonly initializer:
        CharacterInitializer;


    constructor(

        private readonly dependencies:
            CharacterProviderDependencies

    ) {

        this.creationContext = {

            spellCastingSystem:
                dependencies.spellCastingSystem
        };

        this.initializationContext = {

            spellFactory:
                dependencies.spellFactory
        };

        this.initializer =
            dependencies.initializer ??
            new CompositeCharacterInitializer([
                new SpellInitializer()
            ]);
    }


    // ==================================================
    // Register creation strategies
    // ==================================================

    public registerStrategy(

        faction: Faction,

        strategy: CharacterCreationStrategy

    ): this {

        this.strategies.set(
            faction,
            strategy
        );

        return this;
    }


    public unregisterStrategy(
        faction: Faction
    ): boolean {

        return this.strategies.delete(faction);
    }


    public hasStrategy(
        faction: Faction
    ): boolean {

        return this.strategies.has(faction);
    }


    public getStrategy(
        faction: Faction
    ): CharacterCreationStrategy {

        return this.strategies.get(faction) ??
            this.dependencies.defaultStrategy;
    }


    // ==================================================
    // Direct character creation
    // ==================================================

    public createCharacter(
        id: string,
        name: string,
        race: Race,
        characterClass: CharacterClass,
        faction: Faction,
        position: Vector2,
        options: CharacterCreationOptions = {}
    ): Character {

        const request: CharacterCreationRequest = {
            id,
            name,
            race,
            characterClass,
            faction,
            position: {
                x: position.x,
                y: position.y
            },

            spriteId: options.spriteId ?? id,
            level: options.level ?? 1,
            direction: options.direction ?? "down",
            spells: [...(options.spells ?? [])]
        };

        return this.create(request);
    }


    // ==================================================
    // Configuration-driven character creation
    // ==================================================

    public createMapCharacter(
        config: MapCharacterConfig
    ): Character {

        const race =
            this.dependencies.raceProvider.get(
                config.race
            );

        const characterClass =
            this.dependencies.classProvider.get(
                config.characterClass
            );

        return this.createCharacter(
            config.id,
            config.name,
            race,
            characterClass,
            config.faction,
            config.position,
            {
                spriteId: config.spriteId,
                level: config.level ?? 1,
                direction: config.direction,
                spells: config.spells ?? []
            }
        );
    }


    // ==================================================
    // Resolved character creation
    // ==================================================

    public create(
        request: CharacterCreationRequest
    ): Character {
        this.validateRequest(request);

        const normalizedRequest =
            this.copyRequest(request);

        const strategy = this.getStrategy(
            normalizedRequest.faction
        );

        const character = strategy.create(
            normalizedRequest,
            this.creationContext
        );

        if (character.id !== normalizedRequest.id) {
            throw new Error(
                `Character strategy returned ID ` +
                `"${character.id}" instead of ` +
                `"${normalizedRequest.id}".`
            );
        }

        this.initializer.initialize(
            character,
            normalizedRequest,
            this.initializationContext
        );

        return character;
    }


    // ==================================================
    // Bulk character creation
    // ==================================================

    public createMapCharacters(
        configs: readonly MapCharacterConfig[]
    ): Character[] {

        const ids = new Set<string>();

        // Validate duplicate IDs before construction.
        for (const config of configs) {
            if (ids.has(config.id)) {
                throw new Error(
                    `Duplicate character ID: ${config.id}`
                );
            }

            ids.add(config.id);
        }

        return configs.map(
            config => this.createMapCharacter(config)
        );
    }


    // ==================================================
    // Validation
    // ==================================================

    private validateRequest(
        request: CharacterCreationRequest
    ): void {
        if (!request.id.trim()) {
            throw new Error(
                "Character ID cannot be empty."
            );
        }

        if (typeof request.spriteId !== "string" || !request.spriteId.trim()) {
            throw new Error(`Missing spriteId for "${request.id}".`);
        }

        if (!request.name.trim()) {
            throw new Error(
                "Character name cannot be empty."
            );
        }

        if (
            !Number.isInteger(request.level) ||
            request.level < 1
        ) {
            throw new Error(
                `Invalid character level: ` +
                `${request.level}`
            );
        }

        if (
            !Number.isInteger(request.position.x) ||
            !Number.isInteger(request.position.y)
        ) {
            throw new Error(
                `Invalid position for character ` +
                `"${request.id}".`
            );
        }

        const directions: readonly CharacterDirection[] = [
            "up",
            "down",
            "left",
            "right"
        ];

        if (!directions.includes(request.direction)) {
            throw new Error(
                `Invalid character direction: ` +
                `${request.direction}`
            );
        }

        for (const spellId of request.spells) {
            if (!spellId.trim()) {
                throw new Error(
                    `Empty spell ID for "${request.id}".`
                );
            }
        }
    }


    // ==================================================
    // Configuration isolation
    // ==================================================

    private copyRequest(
        request: CharacterCreationRequest
    ): CharacterCreationRequest {
        return {
            ...request,
            position: {
                x: request.position.x,
                y: request.position.y
            },

            spells: [...request.spells]
        };
    }
}



// import { Character } from "./Character";
// import { RaceType, ClassType } from "./CharacterTypes";
// import type {
//     Race
// } from "./Race";

// import type {
//     CharacterClass
// } from "./CharacterClass";

// import { Faction } from "./Character";
// import type {
//     MapCharacterConfig,
//     CharacterDirection
// } from "./MapCharacterConfig";

// import type {
//     CharacterCreationRequest
// } from "./CharacterCreationRequest";

// import type {
//     CharacterCreationStrategy,
//     CharacterCreationContext
// } from "./CharacterCreationStrategy";

// import type {
//     CharacterInitializer,
//     CharacterInitializationContext
// } from "./CharacterInitializer";

// import { SpellInitializer } from "../Magic/SpellInitializer";
// import {
//     CompositeCharacterInitializer
// } from "./CharacterInitializer";

// import type {
//     CharacterFactory
// } from "./CharacterSpawnAdapter";
// import type { Vector2 } from "../Graphics/SpriteTypes";
// import { SpellCastingSystem } from "../Magic/Systems/SpellCastingSystem";
// import { SpellFactory } from "../Magic/Factories/SpellFactory";



// // ======================================================
// // Registry contracts
// // ======================================================

// export interface RaceProvider {

//     get(type: RaceType): Race;
// }

// export interface CharacterClassProvider {

//     get(type: ClassType): CharacterClass;
// }


// // ======================================================
// // Character creation options
// // ======================================================

// export interface CharacterCreationOptions {

//     readonly level?: number;

//     readonly direction?: CharacterDirection;

//     readonly spells?: readonly string[];
// }


// // ======================================================
// // Character provider dependencies
// // ======================================================

// export interface CharacterProviderDependencies {

//     readonly spellCastingSystem: SpellCastingSystem;

//     readonly spellFactory: SpellFactory;

//     readonly raceProvider: RaceProvider;

//     readonly classProvider: CharacterClassProvider;

//     readonly defaultStrategy: CharacterCreationStrategy;

//     readonly initializer?: CharacterInitializer;
// }


// // ======================================================
// // CharacterProvider
// // ======================================================

// export class CharacterProvider implements
//     CharacterFactory<MapCharacterConfig, Character> {

//     private readonly strategies =
//         new Map<Faction, CharacterCreationStrategy>();

//     private readonly creationContext:
//         CharacterCreationContext;

//     private readonly initializationContext:
//         CharacterInitializationContext;

//     private readonly initializer:
//         CharacterInitializer;


//     constructor(

//         private readonly dependencies:
//             CharacterProviderDependencies

//     ) {

//         this.creationContext = {

//             spellCastingSystem:
//                 dependencies.spellCastingSystem
//         };

//         this.initializationContext = {

//             spellFactory:
//                 dependencies.spellFactory
//         };

//         this.initializer =
//             dependencies.initializer ??
//             new CompositeCharacterInitializer([
//                 new SpellInitializer()
//             ]);
//     }


//     // ==================================================
//     // Register creation strategies
//     // ==================================================

//     public registerStrategy(

//         faction: Faction,

//         strategy: CharacterCreationStrategy

//     ): this {

//         this.strategies.set(
//             faction,
//             strategy
//         );

//         return this;
//     }


//     public unregisterStrategy(
//         faction: Faction
//     ): boolean {

//         return this.strategies.delete(faction);
//     }


//     public hasStrategy(
//         faction: Faction
//     ): boolean {

//         return this.strategies.has(faction);
//     }


//     public getStrategy(
//         faction: Faction
//     ): CharacterCreationStrategy {

//         return this.strategies.get(faction) ??
//             this.dependencies.defaultStrategy;
//     }


//     // ==================================================
//     // Direct character creation
//     // ==================================================

//     public createCharacter(
//         id: string,
//         name: string,
//         race: Race,
//         characterClass: CharacterClass,
//         faction: Faction,
//         position: Vector2,
//         options: CharacterCreationOptions = {}
//     ): Character {

//         const request: CharacterCreationRequest = {
//             id,
//             name,
//             race,
//             characterClass,
//             faction,
//             position: {
//                 x: position.x,
//                 y: position.y
//             },

//             level: options.level ?? 1,
//             direction: options.direction ?? "down",
//             spells: [...(options.spells ?? [])]
//         };

//         return this.create(request);
//     }


//     // ==================================================
//     // Configuration-driven character creation
//     // ==================================================

//     public createMapCharacter(
//         config: MapCharacterConfig
//     ): Character {

//         const race =
//             this.dependencies.raceProvider.get(
//                 config.race
//             );

//         const characterClass =
//             this.dependencies.classProvider.get(
//                 config.characterClass
//             );

//         return this.createCharacter(
//             config.id,
//             config.name,
//             race,
//             characterClass,
//             config.faction,
//             config.position,
//             {
//                 level: config.level ?? 1,
//                 direction: config.direction,
//                 spells: config.spells ?? []
//             }
//         );
//     }


//     // ==================================================
//     // Resolved character creation
//     // ==================================================

//     public create(
//         request: CharacterCreationRequest
//     ): Character {
//         this.validateRequest(request);

//         const normalizedRequest =
//             this.copyRequest(request);

//         const strategy = this.getStrategy(
//             normalizedRequest.faction
//         );

//         const character = strategy.create(
//             normalizedRequest,
//             this.creationContext
//         );

//         if (character.id !== normalizedRequest.id) {
//             throw new Error(
//                 `Character strategy returned ID ` +
//                 `"${character.id}" instead of ` +
//                 `"${normalizedRequest.id}".`
//             );
//         }

//         this.initializer.initialize(
//             character,
//             normalizedRequest,
//             this.initializationContext
//         );

//         return character;
//     }


//     // ==================================================
//     // Bulk character creation
//     // ==================================================

//     public createMapCharacters(
//         configs: readonly MapCharacterConfig[]
//     ): Character[] {

//         const ids = new Set<string>();

//         // Validate duplicate IDs before construction.
//         for (const config of configs) {
//             if (ids.has(config.id)) {
//                 throw new Error(
//                     `Duplicate character ID: ${config.id}`
//                 );
//             }

//             ids.add(config.id);
//         }

//         return configs.map(
//             config => this.createMapCharacter(config)
//         );
//     }


//     // ==================================================
//     // Validation
//     // ==================================================

//     private validateRequest(
//         request: CharacterCreationRequest
//     ): void {
//         if (!request.id.trim()) {
//             throw new Error(
//                 "Character ID cannot be empty."
//             );
//         }

//         if (!request.name.trim()) {
//             throw new Error(
//                 "Character name cannot be empty."
//             );
//         }

//         if (
//             !Number.isInteger(request.level) ||
//             request.level < 1
//         ) {
//             throw new Error(
//                 `Invalid character level: ` +
//                 `${request.level}`
//             );
//         }

//         if (
//             !Number.isFinite(request.position.x) ||
//             !Number.isFinite(request.position.y)
//         ) {
//             throw new Error(
//                 `Invalid position for character ` +
//                 `"${request.id}".`
//             );
//         }

//         const directions: readonly CharacterDirection[] = [
//             "up",
//             "down",
//             "left",
//             "right"
//         ];

//         if (!directions.includes(request.direction)) {
//             throw new Error(
//                 `Invalid character direction: ` +
//                 `${request.direction}`
//             );
//         }

//         for (const spellId of request.spells) {
//             if (!spellId.trim()) {
//                 throw new Error(
//                     `Empty spell ID for "${request.id}".`
//                 );
//             }
//         }
//     }


//     // ==================================================
//     // Configuration isolation
//     // ==================================================

//     private copyRequest(
//         request: CharacterCreationRequest
//     ): CharacterCreationRequest {
//         return {
//             ...request,
//             position: {
//                 x: request.position.x,
//                 y: request.position.y
//             },

//             spells: [...request.spells]
//         };
//     }
// }