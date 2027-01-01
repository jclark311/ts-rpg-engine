import type { Vector2 } from "../../Graphics/SpriteTypes";
import type { SpatialEntity } from "./SpatialEntity";

import { GridMath } from "./GridMath";

export class SpatialIndex<T extends SpatialEntity> {
    private readonly entities = new Map<string, T>();

    private readonly cells =
        new Map<string, Set<T>>();

    private readonly locations =
        new Map<string, string>();

    add(entity: T): void {
        if (this.entities.has(entity.id)) {
            throw new Error(
                `Duplicate entity: ${entity.id}`
            );
        }

        if (!GridMath.isGridPosition(entity.position)) {
            throw new Error("Invalid entity position");
        }

        this.entities.set(entity.id, entity);
        this.insert(entity);
    }

    remove(id: string): void {
        const entity = this.entities.get(id);

        if (!entity) {
            return;
        }

        this.removeFromCell(entity);
        this.entities.delete(id);
    }

    get(id: string): T | undefined {
        return this.entities.get(id);
    }

    getAll(): T[] {
        return [...this.entities.values()];
    }

    getAt(position: Vector2): T[] {
        return [
            ...(this.cells.get(GridMath.key(position))
                ?? [])
        ];
    }

    move(entity: T, position: Vector2): void {
        if (this.entities.get(entity.id) !== entity) {
            throw new Error("Entity is not registered");
        }

        if (!GridMath.isGridPosition(position)) {
            throw new Error("Invalid grid position");
        }

        this.removeFromCell(entity);

        entity.position = { ...position };

        this.insert(entity);
    }

    getInRadius(
        center: Vector2,
        radius: number
    ): T[] {
        if (!Number.isFinite(radius) || radius < 0) {
            throw new Error("Invalid radius");
        }

        const result: T[] = [];

        for (
            let y = Math.ceil(center.y - radius);
            y <= Math.floor(center.y + radius);
            y++
        ) {
            for (
                let x = Math.ceil(center.x - radius);
                x <= Math.floor(center.x + radius);
                x++
            ) {
                const position = { x, y };

                if (
                    GridMath.euclidean(center, position)
                    <= radius
                ) {
                    result.push(...this.getAt(position));
                }
            }
        }

        return result;
    }

    private insert(entity: T): void {
        const key = GridMath.key(entity.position);

        let cell = this.cells.get(key);

        if (!cell) {
            cell = new Set<T>();
            this.cells.set(key, cell);
        }

        cell.add(entity);
        this.locations.set(entity.id, key);
    }

    private removeFromCell(entity: T): void {
        const key = this.locations.get(entity.id);

        if (key === undefined) {
            return;
        }

        const cell = this.cells.get(key);

        cell?.delete(entity);

        if (cell?.size === 0) {
            this.cells.delete(key);
        }

        this.locations.delete(entity.id);
    }
}