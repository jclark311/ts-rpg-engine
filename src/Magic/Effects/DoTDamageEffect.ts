import type { SpellEffect } from "./SpellEffect";
import type { SpellContext } from "../SpellContext";
import { ActiveDoTEffect } from "./ActiveDoTEffect";

export type DoTStackingPolicy =
    | "refresh"
    | "replace"
    | "stack"
    | "ignore";

export interface DoTDamageConfig {
    readonly power: number;
    readonly element: string;

    readonly duration: number;
    readonly interval: number;

    readonly magicScaling: number;

    readonly stacking: DoTStackingPolicy;
    readonly maxStacks: number;
}

export class DoTDamageEffect implements SpellEffect {
    constructor(
        private readonly spellId: string,
        private readonly config: DoTDamageConfig
    ) {}

    apply(context: SpellContext): void {
        const damagePerTick = Math.round(
            this.config.power +
            context.caster.magicPower *
            this.config.magicScaling
        );

        for (const target of context.targets) {
            if (!target.isAlive) {
                continue;
            }

            const effect = new ActiveDoTEffect(
                this.spellId,
                context.caster,
                target,
                damagePerTick,
                this.config
            );

            target.statusEffects.add(effect);
        }
    }
}