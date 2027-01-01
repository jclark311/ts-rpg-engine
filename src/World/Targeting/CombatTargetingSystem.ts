import { SpatialIndex } from "../Spatial/SpatialIndex";
import { LineOfSightSystem } from "./LineOfSightSystem";
import { GridMath } from "../Spatial/GridMath";
import type { Combatant } from "../../Combat/Combatant";

export interface CombatTargetingRule {
    range: number;
    minimumRange?: number;
    requiresLineOfSight: boolean;
    allowFriendlyFire?: boolean;
}

export class CombatTargetingSystem<T extends Combatant> {

    constructor(
        private readonly spatial: SpatialIndex<T>,
        private readonly visibility: LineOfSightSystem
    ) {}

    canTarget(
        attacker: T,
        target: T,
        rule: CombatTargetingRule
    ): boolean {
        if (!attacker.isAlive || !target.isAlive) {
            return false;
        }

        if (
            !rule.allowFriendlyFire &&
            attacker.teamId === target.teamId
        ) {
            return false;
        }

        const distance = GridMath.manhattan(
            attacker.position,
            target.position
        );

        if (
            distance > rule.range ||
            distance < (rule.minimumRange ?? 0)
        ) {
            return false;
        }

        return !rule.requiresLineOfSight
            || this.visibility.hasLineOfSight(
                attacker.position,
                target.position
            );
    }

    getValidTargets(
        attacker: T,
        rule: CombatTargetingRule
    ): T[] {
        return this.spatial
            .getInRadius(attacker.position, rule.range)
            .filter(target =>
                this.canTarget(attacker, target, rule)
            );
    }
}

export const AttackTargeting = {
    melee: {
        range: 1,
        requiresLineOfSight: false
    },

    spear: {
        range: 2,
        requiresLineOfSight: true
    },

    bow: {
        range: 6,
        minimumRange: 2,
        requiresLineOfSight: true
    },

    magic: {
        range: 8,
        requiresLineOfSight: true
    }
} satisfies Record<string, CombatTargetingRule>;