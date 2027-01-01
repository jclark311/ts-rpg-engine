// import {
//     MapCharacterSpawn
// } from "./Tilemap/Objects/MapCharacterSpawn";
import type { MapCharacterSpawn } from "../World/Tilemap/Objects/MapCharacterSpawn";
import type { MapCharacterProvider } from "../World/MapManager";

export interface CharacterConfigRegistry<TConfig> {
    get(id: string): TConfig;
}

export interface CharacterFactory<TConfig, TCharacter> {
    createMapCharacter(config: TConfig): TCharacter;
}

export class CharacterSpawnAdapter<TConfig, TCharacter>
    implements MapCharacterProvider<TCharacter> {

    constructor(
        private readonly registry:
            CharacterConfigRegistry<TConfig>,

        private readonly factory:
            CharacterFactory<TConfig, TCharacter>,

        private readonly configureSpawn: (
            config: TConfig,
            spawn: MapCharacterSpawn
        ) => TConfig
    ) {}

    public createFromSpawn(
        spawn: MapCharacterSpawn
    ): TCharacter {

        const definition = this.registry.get(
            spawn.characterId
        );

        const config = this.configureSpawn(
            definition,
            spawn
        );

        return this.factory.createMapCharacter(config);
    }
}

// const spawnAdapter = new CharacterSpawnAdapter<
//     MapCharacterConfig,
//     Character
// >(
//     characterConfigRegistry,
//     characterProvider,

//     (definition, spawn) => ({
//         ...definition,

//         id: spawn.id,

//         position: new Vector2(
//             spawn.position.x,
//             spawn.position.y
//         ),

//         direction: spawn.direction
//     })
// );