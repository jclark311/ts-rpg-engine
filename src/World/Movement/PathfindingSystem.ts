import type { Vector2 } from "../../Graphics/SpriteTypes";
import type { SpatialEntity } from "../Spatial/SpatialEntity";
import { MovementSystem } from "./MovementSystem";
import { Tilemap } from "../Tilemap/Tilemap";
import { GridMath } from "../Spatial/GridMath";

interface PathNode {
    position: Vector2;
    g: number;
    h: number;
    parent?: PathNode;
}

export interface PathfindingStrategy<T extends SpatialEntity> {
    findPath(entity: T, goal: Vector2): Vector2[];
}

export class AStarPathfinding<T extends SpatialEntity> implements PathfindingStrategy<T> {
    constructor(
        private readonly movement: MovementSystem<T>,
        private readonly map: Tilemap
    ) {}

    findPath(entity: T, goal: Vector2): Vector2[] {
        const start = { ...entity.position };

        if (!this.movement.canMoveTo(entity, goal)) {
            return [];
        }

        const open = new Map<string, PathNode>();
        const closed = new Set<string>();

        open.set(GridMath.key(start), {
            position: start,
            g: 0,
            h: GridMath.manhattan(start, goal)
        });

        while (open.size > 0) {
            const current = [...open.values()]
                .reduce((best, node) =>
                    node.g + node.h < best.g + best.h
                        ? node
                        : best
                );

            const currentKey =
                GridMath.key(current.position);

            if (GridMath.equals(current.position, goal)) {
                return this.reconstruct(current);
            }

            open.delete(currentKey);
            closed.add(currentKey);

            for (
                const position of
                GridMath.neighbors(current.position)
            ) {
                const key = GridMath.key(position);

                if (
                    closed.has(key) ||
                    !this.movement.canMoveTo(entity, position)
                ) {
                    continue;
                }

                const terrainCost =
                    this.map.getMovementCost(position.x, position.y);

                const cost = current.g +
                    (Number.isFinite(terrainCost)
                        ? terrainCost
                        : 1);

                const existing = open.get(key);

                if (!existing || cost < existing.g) {
                    open.set(key, {
                        position,
                        g: cost,
                        h: GridMath.manhattan(
                            position,
                            goal
                        ),
                        parent: current
                    });
                }
            }
        }

        return [];
    }

    private reconstruct(node: PathNode): Vector2[] {
        const path: Vector2[] = [];

        let current: PathNode | undefined = node;

        while (current?.parent) {
            path.push(current.position);
            current = current.parent;
        }

        return path.reverse();
    }
}