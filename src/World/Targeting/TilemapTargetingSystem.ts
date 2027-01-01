import type { Combatant } from "../../Combat/Combatant";
import { SpatialIndex } from "../Spatial/SpatialIndex";
import { LineOfSightSystem } from "./LineOfSightSystem";
import type { Vector2 } from "../../Graphics/SpriteTypes";

export class TilemapTargetingSystem<T extends Combatant> {

    constructor(
        private readonly spatial: SpatialIndex<T>,
        private readonly visibility: LineOfSightSystem
    ) {}

    getCharactersInRadius(
        position: Vector2,
        radius: number
    ): T[] {
        return this.spatial
            .getInRadius(position, radius)
            .filter(character => character.isAlive);
    }

    isEnemy(caster: T, target: T): boolean {
        return caster.teamId !== target.teamId;
    }

    isAlly(caster: T, target: T): boolean {
        return caster.teamId === target.teamId;
    }

    hasLineOfSight(
        caster: T,
        target: T
    ): boolean {
        return this.visibility.hasLineOfSight(
            caster.position,
            target.position
        );
    }

    getEnemiesInRadius(
        caster: T,
        position: Vector2,
        radius: number,
        requireLineOfSight = false
    ): T[] {
        return this.getCharactersInRadius(
            position,
            radius
        ).filter(target =>
            this.isEnemy(caster, target) &&
            (
                !requireLineOfSight ||
                this.visibility.hasLineOfSight(
                    position,
                    target.position
                )
            )
        );
    }

    getAlliesInRadius(
        caster: T,
        position: Vector2,
        radius: number
    ): T[] {
        return this.getCharactersInRadius(
            position,
            radius
        ).filter(target =>
            this.isAlly(caster, target)
        );
    }
}