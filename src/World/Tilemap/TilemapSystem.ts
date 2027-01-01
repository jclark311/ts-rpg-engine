import { Tilemap } from "./Tilemap";
import { GameEventBus } from "../../Core/GameEventBus";
import { GameClock } from "../../Core/GameClock";

import { Character } from "../../Character/Character";
import type { GameEvents } from "../../Events/GameEvents";

import { MapManager } from "../MapManager";

import type {
    CharacterWorldAdapter
} from "../../Data/GameDependencies";

import {
    TilemapCollision
} from "./Collision/TilemapCollision";

import type {
    NavigationGrid
} from "./Collision/NavigationGrid";
import type { Direction } from "../../Core/Types";
import type { Point } from "../../Core/Types";
import type { Vector2 } from "../../Graphics/SpriteTypes";

export class TilemapSystem implements NavigationGrid {
    
    constructor(
        private readonly mapManager: MapManager<Character>,
        public readonly eventBus: GameEventBus<GameEvents>,
        public readonly clock: GameClock,
        private readonly characterWorld: CharacterWorldAdapter
    ) {}

    public get map(): Tilemap {
        return this.mapManager.currentMap;
    }

    public get width(): number {
        return this.map.width;
    }

    public get height(): number {
        return this.map.height;
    }

    public get tileWidth(): number {
        return this.map.tileWidth;
    }

    public get tileHeight(): number {
        return this.map.tileHeight;
    }

    public get characters(): readonly Character[] {
        return this.mapManager.characters;
    }

    public getCharacter(id: string): Character | undefined {
        return this.characters.find(character =>
            this.characterWorld.getId(character) === id
        );
    }

    public isOccupied(
        x: number,
        y: number,
        ignoredCharacter?: Character
    ): boolean {
        return this.characters.some(character => {
            if (character === ignoredCharacter) {
                return false;
            }

            const position =
                this.characterWorld.getTilePosition(
                    character
                );

            return position.x === x &&
                position.y === y;
        });
    }

    public isWalkable(x: number, y: number): boolean {
        return this.map.isWalkable(x, y) &&
            !this.isOccupied(x, y);
    }

    public getMovementCost(x: number, y: number): number {
        return this.isWalkable(x, y)
            ? this.map.getMovementCost(x, y)
            : Infinity;
    }

    private canMoveTo(
        character: Character,
        destination: Point
    ): boolean {
        if (
            !this.map.isWalkable(
                destination.x,
                destination.y
            )
        ) {
            return false;
        }

        for (const entity of this.characters) {
            if (entity === character) {
                continue;
            }

            const position = entity.position;

            // Destination tile is already occupied
            // or reserved by another character.
            if (
                position.x === destination.x &&
                position.y === destination.y
            ) {
                return false;
            }

            // Reserve the source tile until the
            // other character finishes moving.
            if (entity.isMoving) {
                const previous = entity.previousPosition;

                if (
                    previous.x === destination.x &&
                    previous.y === destination.y
                ) {
                    return false;
                }
            }
        }

        return true;
    }

    private readonly directionOffsets: Record<
        Direction,
        Point
    > = {
        up: { x: 0, y: -1 },
        down: { x: 0, y: 1 },
        left: { x: -1, y: 0 },
        right: { x: 1, y: 0 }
    };

    public tryMove(
        character: Character,
        direction: Direction
    ): boolean {
        if (
            !character.isAlive ||
            character.isMoving
        ) {
            return false;
        }

        character.setDirection(direction);

        const offset = this.directionOffsets[direction];

        const destination: Point = {
            x: character.position.x + offset.x,
            y: character.position.y + offset.y
        };

        if (!this.canMoveTo(character, destination)) {
            return false;
        }

        return character.moveTo(destination);
    }

    public moveCharacter(
        character: Character,
        x: number,
        y: number
    ): boolean {

        if (
            !character.isAlive ||
            character.isMoving
        ) {

            return false;
        }

        if (
            !Number.isInteger(x) ||
            !Number.isInteger(y)
        ) {

            return false;
        }

        const position =
            this.characterWorld.getTilePosition(
                character
            );

        const dx = x - position.x;

        const dy = y - position.y;

        // Only allow movement to an adjacent tile.

        if (
            Math.abs(dx) + Math.abs(dy) !== 1
        ) {
            return false;
        }

        const pos = { x, y }

        if (!this.canMoveTo(character, pos)) {
            return false;
        }

        return this.characterWorld.moveTo(
            character,
            { x, y }
        );
    }

    public moveCharacterBy(
        character: Character,
        dx: number,
        dy: number
    ): boolean {

        const position =
            this.characterWorld.getTilePosition(
                character
            );

        return this.moveCharacter(
            character,
            position.x + dx,
            position.y + dy
        );
    }

    public getNavigationGrid(
        ignoredCharacter?: Character
    ): NavigationGrid {
        const system = this;

        // Resolve the active map on every query.
        return {
            get width() {
                return system.width;
            },

            get height() {
                return system.height;
            },

            isWalkable(x, y) {
                return system.canNavigate(
                    x, y, ignoredCharacter
                );
            },

            getMovementCost(x, y) {
                return system.canNavigate(
                    x, y, ignoredCharacter
                )
                    ? system.map.getMovementCost(x, y)
                    : Infinity;
            }
        };

        function unused(): void {}
    }

    private canNavigate(
        x: number,
        y: number,
        ignoredCharacter?: Character
    ): boolean {

        return this.map.isWalkable(x, y) &&
            !this.isOccupied(x, y, ignoredCharacter);
    }

    public createCollisionSnapshot(
        ignoredCharacter?: Character
    ): TilemapCollision {

        return new TilemapCollision(
            this.map,
            {
                isOccupied: (x, y) =>
                    this.isOccupied(
                        x, y, ignoredCharacter
                    )
            }
        );
    }

    public worldToTile(x: number, y: number) {
        return this.map.worldToTile(x, y);
    }

    public tileToWorld(x: number, y: number) {
        return this.map.tileToWorld(x, y);
    }

    public teleportEntity(
        character: Character,
        position: Vector2
    ): void {

        const map = this.map;

        if (!map.contains(position)) {
            throw new Error(
                `Map "${map.id}": teleport destination ` +
                `(${position.x}, ${position.y}) ` +
                `is outside the map.`
            );
        }

        if (!map.isWalkable(position.x, position.y)) {
            throw new Error(
                `Map "${map.id}": teleport destination ` +
                `(${position.x}, ${position.y}) ` +
                `is not walkable.`
            );
        }

        if (!this.canMoveTo(character, position)) {
            throw new Error(
                `Map "${map.id}": teleport destination ` +
                `(${position.x}, ${position.y}) ` +
                `is occupied or reserved.`
            );
        }

        this.characterWorld.setTilePosition(
            character,
            { ...position }
        );
    }

    // public teleportEntity(
    //     character: Character,
    //     position: Vector2
    // ): void {

    //     const map = this.mapManager.currentMap;

    //     if (!map.contains(position)) {
    //         throw new Error(
    //             `Map "${map.id}": teleport destination ` +
    //             `(${position.x}, ${position.y}) is outside the map.`
    //         );
    //     }

    //     if (!map.isWalkable(position.x, position.y)) {
    //         throw new Error(
    //             `Map "${map.id}": teleport destination ` +
    //             `(${position.x}, ${position.y}) is not walkable.`
    //         );
    //     }

    //     const characterId =
    //         this.characterWorld.getId(character);

    //     const occupied = this.mapManager.characters.some(other => {

    //         if (
    //             this.characterWorld.getId(other) === characterId
    //         ) {
    //             return false;
    //         }

    //         const otherPosition =
    //             this.characterWorld.getTilePosition(other);

    //         return (
    //             otherPosition.x === position.x &&
    //             otherPosition.y === position.y
    //         );
    //     });

    //     if (occupied) {
    //         throw new Error(
    //             `Map "${map.id}": teleport destination ` +
    //             `(${position.x}, ${position.y}) is occupied.`
    //         );
    //     }

    //     this.characterWorld.setTilePosition(
    //         character,
    //         { ...position }
    //     );
    // }
}
