import type { Vector2 } from "../../Graphics/SpriteTypes";
import type { TileLayer } from "./TileLayer";
import type { TileRegistry } from "./TileRegistry";
import type { MapObject } from "./Objects/MapObject";
import type { MapCharacterSpawn, SpawnDirection } from "./Objects/MapCharacterSpawn";
import type { MapPlayerSpawn } from "./Objects/MapPlayerSpawn";
import { MapTriggerParser } from "../Triggers/MapTriggerParser";

import type {
    MapEntryPoint,
    MapTriggerConfig,
    TilePosition
} from "../Triggers/MapTriggerTypes";

export interface TilemapDimensions {
    width: number;
    height: number;
    tileWidth: number;
    tileHeight: number;
}

export class Tilemap {
    private triggerConfigs: MapTriggerConfig[] = [];

    constructor(
        public readonly id: string,
        public readonly dimensions: TilemapDimensions,
        public readonly registry: TileRegistry,
        public readonly layers: readonly TileLayer[],
        public readonly objects: readonly MapObject[]
    ) {
        this.initializeTriggers();
    }

    public get width(): number {
        return this.dimensions.width;
    }

    public get height(): number {
        return this.dimensions.height;
    }

    public get tileWidth(): number {
        return this.dimensions.tileWidth;
    }

    public get tileHeight(): number {
        return this.dimensions.tileHeight;
    }

    public get pixelWidth(): number {
        return this.width * this.tileWidth;
    }

    public get pixelHeight(): number {
        return this.height * this.tileHeight;
    }

    public getLayer(name: string): TileLayer | undefined {
        return this.layers.find(
            layer => layer.name === name
        );
    }

    public getObjects(type: string): MapObject[] {
        return this.objects.filter(
            object => object.type === type
        );
    }

    public contains(position: Vector2): boolean {
        const { x, y } = position;
        return Number.isInteger(x)
            && Number.isInteger(y)
            && x >= 0
            && y >= 0
            && x < this.width
            && y < this.height;
    }

    public worldToTile(x: number, y: number) {
        return {
            x: Math.floor(x / this.tileWidth),
            y: Math.floor(y / this.tileHeight)
        };
    }

    public tileToWorld(x: number, y: number) {
        return {
            x: x * this.tileWidth,
            y: y * this.tileHeight
        };
    }

    public isWalkable(x: number, y: number): boolean {
        const position = { x, y }

        if (!this.contains(position)) {
            return false;
        }

        for (const layer of this.layers) {

            const localX =
                x - layer.options.offsetX / this.tileWidth;

            const localY =
                y - layer.options.offsetY / this.tileHeight;

            const cell = layer.getCell(localX, localY);

            if (!cell) {
                continue;
            }

            if (layer.collision || !cell.walkable) {
                return false;
            }
        }

        return true;
    }

    public getMovementCost(x: number, y: number): number {
        if (!this.isWalkable(x, y)) {
            return Infinity;
        }

        let cost = 1;

        for (const layer of this.layers) {

            const tile = layer.getTile(
                x - layer.options.offsetX / this.tileWidth,
                y - layer.options.offsetY / this.tileHeight
            );

            if (tile) {
                cost = Math.max(cost, tile.movementCost);
            }
        }

        return cost;
    }

    public getCharacterSpawns(): MapCharacterSpawn[] {
        return this.getObjects("CharacterSpawn").map(object => {
            const id = object.name?.trim();
            const characterId = this.getObjectProperty(object, "characterId");

            if (!id) {
                throw new Error(
                    `Map "${this.id}": every CharacterSpawn must have a name.`
                );
            }

            if (typeof characterId !== "string" || !characterId.trim()) {
                throw new Error(
                    `Map "${this.id}": missing characterId on "${id}".`
                );
            }

            return {
                id,
                characterId: characterId.trim(),
                position: this.worldToTile(object.x, object.y),
                direction: this.getSpawnDirection(object)
            };
        });
    }

    public getPlayerSpawns(): MapPlayerSpawn[] {
        const objects = this.getObjects("PlayerSpawn");
        const ids = new Set<string>();

        return objects.map(object => {
            const id = object.name?.trim();

            if (!id) {
                throw new Error(
                    `Map "${this.id}": every PlayerSpawn ` +
                    `must have a name.`
                );
            }

            if (ids.has(id)) {
                throw new Error(
                    `Map "${this.id}": duplicate ` +
                    `PlayerSpawn "${id}".`
                );
            }

            ids.add(id);

            return {
                id,
                position: this.worldToTile(
                    object.x,
                    object.y
                ),
                direction: this.getSpawnDirection(object)
            };
        });
    }

    // public getPlayerSpawns(): MapPlayerSpawn[] {
    //     // EntryPoint is retained for existing map-transition objects.
    //     const objects = [
    //         ...this.getObjects("PlayerSpawn"),
    //         ...this.getObjects("EntryPoint")
    //     ];

    //     const ids = new Set<string>();

    //     return objects.map(object => {
    //         const id = object.name?.trim();

    //         if (!id) {
    //             throw new Error(
    //                 `Map "${this.id}": every player entry must have a name.`
    //             );
    //         }

    //         if (ids.has(id)) {
    //             throw new Error(
    //                 `Map "${this.id}": duplicate player entry "${id}".`
    //             );
    //         }

    //         ids.add(id);

    //         return {
    //             id,
    //             position: this.worldToTile(object.x, object.y),
    //             direction: this.getSpawnDirection(object)
    //         };
    //     });
    // }

    public getPlayerSpawn(
        id = "default"
    ): MapPlayerSpawn {

        const spawn = this.getPlayerSpawns().find(
            entry => entry.id === id
        );

        if (!spawn) {
            throw new Error(
                `Map "${this.id}": player spawn ` +
                `"${id}" not found. ` +
                `Add a PlayerSpawn with that name in Tiled.`
            );
        }

        return spawn;
    }

    // public getPlayerSpawn(id = "default"): MapPlayerSpawn {
    //     const spawn = this.getPlayerSpawns().find(entry => entry.id === id);

    //     if (!spawn) {
    //         throw new Error(
    //             `Map "${this.id}": player entry "${id}" not found. ` +
    //             'Add a PlayerSpawn (or EntryPoint) with that name in Tiled.'
    //         );
    //     }

    //     return spawn;
    // }

    private getObjectProperty(object: MapObject, name: string): unknown {
        // Work with the adapted MapObject rather than re-reading Tiled JSON.
        // Accept the common normalized record/Map shapes and the raw
        // Tiled property array in case the adapter preserves it.
        const properties: unknown =
            "properties" in object ? object.properties : undefined;

        if (properties instanceof Map) {
            return properties.get(name);
        }

        if (Array.isArray(properties)) {
            for (const property of properties as unknown[]) {
                if (
                    typeof property === "object" &&
                    property !== null &&
                    "name" in property &&
                    property.name === name &&
                    "value" in property
                ) {
                    return property.value;
                }
            }
            return undefined;
        }

        if (
            typeof properties === "object" &&
            properties !== null &&
            Object.prototype.hasOwnProperty.call(properties, name)
        ) {
            return (properties as Readonly<Record<string, unknown>>)[name];
        }

        return undefined;
    }

    private getSpawnDirection(object: MapObject): SpawnDirection {
        const direction = this.getObjectProperty(object, "direction");

        switch (direction) {
            case "up":
            case "down":
            case "left":
            case "right":
                return direction;
            case undefined:
            case null:
            case "":
                return "down";
            default:
                throw new Error(
                    `Map "${this.id}": invalid direction on "${object.name}".`
                );
        }
    }

    public blocksSight(position: Vector2): boolean {
        if (!this.contains(position)) {
            return true;
        }

        const { x, y } = position;

        for (const layer of this.layers) {

            const localX =
                x - layer.options.offsetX / this.tileWidth;

            const localY =
                y - layer.options.offsetY / this.tileHeight;

            const cell = layer.getCell(
                localX,
                localY
            );

            if (!cell) {
                continue;
            }

            const tile = layer.getTile(
                localX,
                localY
            );

            // Explicit visibility properties take precedence
            // over the default collision behavior.

            const blocksSight =
                tile?.definition.blocksSight ??
                (layer.collision || !cell.walkable);

            if (blocksSight) {
                return true;
            }
        }

        return false;
    }

    private initializeTriggers(): void {
        const parser = new MapTriggerParser(
            this.tileWidth,
            this.tileHeight,
            (object, name) =>
                this.getObjectProperty(object, name)
        );

        this.triggerConfigs = parser.parseTriggers(
            this.objects
        );

        for (const trigger of this.triggerConfigs) {
            this.validateTriggerBounds(trigger);

            if (trigger.type === "teleport") {
                if (!this.hasEntryPoint(trigger.targetEntry)) {
                    throw new Error(
                        `Map "${this.id}": trigger "${trigger.name}" ` +
                        `references unknown entry point "${trigger.targetEntry}".`
                    );
                }

                const destination = this.getEntryPoint(
                    trigger.targetEntry
                );

                if (!this.isWalkable(
                    destination.x,
                    destination.y
                )) {
                    throw new Error(
                        `Map "${this.id}": trigger "${trigger.name}" ` +
                        `references an unwalkable destination ` +
                        `at (${destination.x}, ${destination.y}).`
                    );
                }
            }
        }
    }

    private validateTriggerBounds(
        trigger: MapTriggerConfig
    ): void {
        const { x, y, width, height } = trigger.bounds;

        const topLeft = {
            x,
            y
        };

        const bottomRight = {
            x: x + width - 1,
            y: y + height - 1
        };

        if (
            !this.contains(topLeft) ||
            !this.contains(bottomRight)
        ) {
            throw new Error(
                `Map "${this.id}": trigger "${trigger.name}" ` +
                "is outside the map boundaries."
            );
        }
    }

    public getTriggerConfigs(): readonly MapTriggerConfig[] {
        return this.triggerConfigs;
    }

    public hasEntryPoint(id: string): boolean {
        return this.getPlayerSpawns().some(
            spawn => spawn.id === id
        );
    }

    public getEntryPoint(id: string): TilePosition {
        const spawn = this.getPlayerSpawn(id);

        return { ...spawn.position };
    }

    public getEntryPoints(): MapObject[] {
        return this.objects.filter(object =>
            object.layer === "EntryPoints" &&
            object.type === "EntryPoint"
        );
    }

    // public getEntryPoints(): MapEntryPoint[] {
    //     return this.getPlayerSpawns().map(spawn => ({
    //         id: spawn.id,
    //         position: { ...spawn.position }
    //     }));
    // }
}