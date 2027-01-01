import type { MapCharacterProvider } from "../World/MapManager";
import type { MapCharacterSpawn } from "../World/Tilemap/Objects/MapCharacterSpawn";

export interface CharacterDefinitionProvider<TDefinition> {
    get(id: string): TDefinition;
}

export interface CharacterFactory<TConfig, TCharacter> {
    createMapCharacter(config: TConfig): TCharacter;
}

export type CharacterSpawnConfigurator<
    TDefinition,
    TConfig
> = (
    definition: TDefinition,
    spawn: MapCharacterSpawn
) => TConfig;


export class CharacterSpawnAdapter<
    TDefinition,
    TConfig,
    TCharacter
> implements MapCharacterProvider<TCharacter> {

    constructor(

        private readonly registry:
            CharacterDefinitionProvider<TDefinition>,

        private readonly factory:
            CharacterFactory<TConfig, TCharacter>,

        private readonly configureSpawn:
            CharacterSpawnConfigurator<
                TDefinition,
                TConfig
            >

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

        return this.factory.createMapCharacter(
            config
        );
    }
}
