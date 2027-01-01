import type { Character } from "./Character";

// import type {
//     Race,
//     RaceType
// } from "./Race";

// import type {
//     CharacterClass,
//     ClassType
// } from "./CharacterClass";

// import type { Faction } from "./Faction";
import { Race } from "./Race";
import { CharacterClass } from "./CharacterClass";
import { RaceType, ClassType } from "./CharacterTypes";
import type { Vector2 } from "../Graphics/SpriteTypes";
import { Faction } from "./Character";
import type {
    MapCharacterConfig
} from "./MapCharacterConfig";

// import type {
//     Vector2Like
// } from "../Core/GameDependencies";

import type {
    CharacterCreationService
} from "../Config/CharacterServices";


export interface RaceProvider {
    get(type: RaceType): Race;
}


export interface CharacterClassProvider {
    get(type: ClassType): CharacterClass;
}


export interface RPGCharacterProvider {
    createCharacter(
        id: string,
        name: string,
        race: Race,
        characterClass: CharacterClass,

        faction: Faction,

        position: Vector2

    ): Character;
}


export type CharacterInitializer = (

    character: Character,

    config: MapCharacterConfig

) => void;


export class CharacterCreationAdapter
    implements CharacterCreationService {

    constructor(

        private readonly characterProvider:
            RPGCharacterProvider,

        private readonly raceProvider:
            RaceProvider,

        private readonly classProvider:
            CharacterClassProvider,

        private readonly initializeCharacter?:
            CharacterInitializer

    ) {}

    public createCharacter(
        config: MapCharacterConfig
    ): Character {

        // Resolve the race definition.

        const race = this.raceProvider.get(
            config.race
        );

        // Resolve the character class definition.

        const characterClass =
            this.classProvider.get(
                config.characterClass
            );

        // Delegate to the existing character provider.

        const character =
            this.characterProvider.createCharacter(

                config.id,

                config.name,

                race,

                characterClass,

                config.faction,

                {
                    x: config.position.x,

                    y: config.position.y
                }
            );

        // Apply additional instance configuration.

        this.initializeCharacter?.(

            character,

            config
        );

        return character;
    }
}