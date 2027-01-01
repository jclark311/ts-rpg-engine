import type { Tilemap } from "./Tilemap/Tilemap";
import type { TilemapConfig } from "../Config/TilemapConfig";
import type { MapCharacterSpawn } from "./Tilemap/Objects/MapCharacterSpawn";
import type { MapPlayerSpawn } from "./Tilemap/Objects/MapPlayerSpawn";
import type { Vector2 } from "../Graphics/SpriteTypes";

export interface CharacterIdentityProvider<TCharacter> {
    getId(character: TCharacter): string;
}

export interface CharacterPlacementProvider<TCharacter>
    extends CharacterIdentityProvider<TCharacter> {

    getTilePosition(character: TCharacter): Vector2;
    placeAtSpawn(character: TCharacter, spawn: MapPlayerSpawn): void;
}

export interface PlayerEntry {
    readonly characterId: string;
    readonly spawnId: string;
}

export interface MapFactory {
    create(config: TilemapConfig): Promise<Tilemap>;
}

export interface MapCharacterProvider<TCharacter> {
    createFromSpawn(
        spawn: MapCharacterSpawn
    ): TCharacter;
}

interface MapActivationOptions {
    entryPointId?: string;
}

export class MapManager<TCharacter> {
    private readonly maps = new Map<string, Tilemap>();
    private readonly configurations = new Map<string, TilemapConfig>();
    private activeMap?: Tilemap;
    private activeCharacters: TCharacter[] = [];

    constructor(
        private readonly factory: MapFactory,
        private readonly characterProvider: MapCharacterProvider<TCharacter>,
        private readonly identityProvider: CharacterPlacementProvider<TCharacter>
    ) {}

    public get currentMap(): Tilemap {
        if (!this.activeMap) {
            throw new Error("No active map.");
        }

        return this.activeMap;
    }

    public get characters(): readonly TCharacter[] {
        return this.activeCharacters;
    }

    public register(config: TilemapConfig): void {
        if (this.configurations.has(config.id)) {
            throw new Error(
                `Map already registered: ${config.id}`
            );
        }

        this.configurations.set(
            config.id,
            config
        );
    }

    public async load(id: string): Promise<Tilemap> {
        const cached = this.maps.get(id);

        if (cached) {
            return cached;
        }

        const config = this.configurations.get(id);

        if (!config) {
            throw new Error(
                `Unknown map: ${id}`
            );
        }

        const map = await this.factory.create(config);
        this.maps.set(id, map);

        return map;
    }

    public async activate(
        id: string,
        persistentCharacters: readonly TCharacter[] = [],
        playerEntry?: PlayerEntry
    ): Promise<Tilemap> {
        const map = await this.load(id);
        const entry = playerEntry
            ? map.getPlayerSpawn(playerEntry.spawnId)
            : undefined;

        // Validate all IDs and destination tiles, and construct NPCs
        // before modifying the player or publishing the new active map.
        const characters = this.populateMap(
            map,
            persistentCharacters,
            playerEntry,
            entry
        );

        if (playerEntry && entry) {
            const player = characters.get(playerEntry.characterId);

            if (player === undefined) {
                throw new Error(`Persistent player "${playerEntry.characterId}" not found.`);
            }

            this.identityProvider.placeAtSpawn(player, entry);
        }

        // The active character list is authoritative for TilemapSystem,
        // rendering, character queries and world spell targeting.
        this.activeMap = map;
        this.activeCharacters = Array.from(characters.values());

        return map;
    }

    private populateMap(
        map: Tilemap,
        persistentCharacters: readonly TCharacter[],
        playerEntry?: PlayerEntry,
        entry?: MapPlayerSpawn
    ): Map<string, TCharacter> {
        const characters = new Map<string, TCharacter>();
        const ids = new Set<string>();
        const occupied = new Map<string, string>();

        const reserve = (id: string, position: Vector2): void => {
            if (ids.has(id)) {
                throw new Error(`Map "${map.id}": duplicate character ID "${id}".`);
            }

            if (!map.isWalkable(position.x, position.y)) {
                throw new Error(
                    `Map "${map.id}": spawn "${id}" at ` +
                    `(${position.x}, ${position.y}) is outside the map or blocked.`
                );
            }

            const key = `${position.x},${position.y}`;
            const other = occupied.get(key);

            if (other !== undefined) {
                throw new Error(
                    `Map "${map.id}": "${id}" and "${other}" share tile (${key}).`
                );
            }

            ids.add(id);
            occupied.set(key, id);
        };

        // Insert the player/persistent characters first. Reserve the player's
        // destination rather than their position on the previous map.
        for (const character of persistentCharacters) {
            const id = this.identityProvider.getId(character);
            const position = playerEntry?.characterId === id && entry
                ? entry.position
                : this.identityProvider.getTilePosition(character);

            reserve(id, position);
            characters.set(id, character);
        }

        if (playerEntry && !characters.has(playerEntry.characterId)) {
            throw new Error(
                `Persistent player "${playerEntry.characterId}" not found.`
            );
        }

        const spawns = map.getCharacterSpawns();

        // Do not silently discard duplicate NPCs or allow an old-style
        // CharacterSpawn for the same player ID.
        for (const spawn of spawns) {
            reserve(spawn.id, spawn.position);
        }

        // Spawn only after all structural/occupancy validation succeeds.
        for (const spawn of spawns) {
            const character = this.characterProvider.createFromSpawn(spawn);
            const id = this.identityProvider.getId(character);

            if (id !== spawn.id) {
                throw new Error(
                    `Map "${map.id}": character factory returned "${id}" ` +
                    `instead of "${spawn.id}".`
                );
            }

            const position = this.identityProvider.getTilePosition(character);

            if (
                position.x !== spawn.position.x ||
                position.y !== spawn.position.y
            ) {
                throw new Error(
                    `Map "${map.id}": character factory placed "${id}" at the wrong tile. ` +
                    "Verify that request.position is passed to initialPosition."
                );
            }

            characters.set(id, character);
        }

        return characters;
    }

    public unload(id: string): void {
        if (this.activeMap?.id === id) {
            throw new Error(
                "Cannot unload the active map."
            );
        }

        this.maps.delete(id);
    }
}
