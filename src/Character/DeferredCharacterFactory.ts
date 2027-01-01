import { Character } from "./Character";

import type {
    MapCharacterConfig
} from "./MapCharacterConfig";

import type {
    CharacterFactory
} from "./CharacterSpawnAdapter";

export class DeferredCharacterFactory implements
    CharacterFactory<MapCharacterConfig, Character> {

    private factory?:
        CharacterFactory<MapCharacterConfig, Character>;

    public initialize(

        factory: CharacterFactory<
            MapCharacterConfig,
            Character
        >

    ): void {

        if (this.factory) {

            throw new Error(
                "Character factory is already initialized."
            );
        }

        if (factory === this) {

            throw new Error(
                "Character factory cannot delegate to itself."
            );
        }

        this.factory = factory;
    }

    public get isInitialized(): boolean {

        return this.factory !== undefined;
    }

    public createMapCharacter(

        config: MapCharacterConfig

    ): Character {

        if (!this.factory) {

            throw new Error(
                "Character factory has not been initialized."
            );
        }

        return this.factory.createMapCharacter(
            config
        );
    }
}