import { Tilemap } from "../Tilemap";
import type { NavigationGrid } from "./NavigationGrid";

export interface DynamicObstacleProvider {
    isOccupied(x: number, y: number): boolean;
}

export class TilemapCollision implements NavigationGrid {

    constructor(
        private readonly map: Tilemap,
        private readonly obstacles?: DynamicObstacleProvider
    ) {}

    public get width(): number {
        return this.map.width;
    }

    public get height(): number {
        return this.map.height;
    }

    public isWalkable(x: number, y: number): boolean {

        if (!this.map.isWalkable(x, y)) {
            return false;
        }

        return !this.obstacles?.isOccupied(x, y);
    }

    public getMovementCost(x: number, y: number): number {

        if (!this.isWalkable(x, y)) {
            return Infinity;
        }

        return this.map.getMovementCost(x, y);
    }

    public canMoveToWorldPosition(
        x: number,
        y: number
    ): boolean {

        const position = this.map.worldToTile(x, y);

        return this.isWalkable(
            position.x,
            position.y
        );
    }
}