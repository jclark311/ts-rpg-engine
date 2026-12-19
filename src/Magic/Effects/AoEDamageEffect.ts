import type { SpellEffect } from "./SpellEffect";
import type { SpellContext } from "../SpellContext";
import type { Vector2 } from "../../Graphics/SpriteTypes";

export type AoECenter =
    | "caster"
    | "target"
    | "position";

export interface AoEDamageConfig {
    readonly power: number;
    readonly element: string;
    readonly radius: number;
    readonly center: AoECenter;
    readonly friendlyFire: boolean;
    readonly falloff: boolean;
}

export class AoEDamageEffect implements SpellEffect {
    constructor(
        private readonly config: AoEDamageConfig
    ) {
        if (
            !Number.isFinite(config.radius) ||
            config.radius <= 0
        ) {
            throw new Error("Invalid AoE radius");
        }
    }

    apply(context: SpellContext): void {
        const center = this.getCenter(context);

        const targets =
            context.targeting.getCharactersInRadius(
                center,
                this.config.radius
            );

        const baseDamage =
            this.config.power +
            context.caster.magicPower;

        for (const target of new Set(targets)) {
            if (!target.isAlive) {
                continue;
            }

            if (
                !this.config.friendlyFire &&
                !context.targeting.isEnemy(
                    context.caster,
                    target
                )
            ) {
                continue;
            }

            const distance = Math.hypot(
                target.position.x - center.x,
                target.position.y - center.y
            );

            if (distance > this.config.radius) {
                continue;
            }

            const multiplier =
                this.getDamageMultiplier(distance);

            const damage = Math.round(
                baseDamage * multiplier
            );

            target.takeDamage(
                damage,
                this.config.element
            );
        }
    }

    private getCenter(
        context: SpellContext
    ): Vector2 {
        switch (this.config.center) {
            case "caster":
                return context.caster.position;

            case "target": {
                const target = context.targets[0];

                if (!target) {
                    throw new Error("Target required");
                }

                return target.position;
            }

            case "position": {
                if (!context.position) {
                    throw new Error("Position required");
                }

                return context.position;
            }
        }
    }

    private getDamageMultiplier(
        distance: number
    ): number {
        if (!this.config.falloff) {
            return 1;
        }

        return Math.max(
            0.5,
            1 - 0.5 * distance / this.config.radius
        );
    }
}