import type { SpellEffect } from "../Effects/SpellEffect";
import type { SpellContext } from "../SpellContext";

/**
 * WeightedEffect
 * Selects one effect from a weighted collection of effects.
 */
export interface WeightedSpellEffect {
    readonly weight: number;
    readonly effect: SpellEffect;
}

export class WeightedEffect implements SpellEffect {
    private readonly totalWeight: number;

    constructor(
        private readonly effects:
            readonly WeightedSpellEffect[],

        private readonly random: () => number = Math.random
    ) {
        if (effects.some(
            entry => !Number.isFinite(entry.weight) ||
                     entry.weight < 0
        )) {
            throw new RangeError("Invalid effect weight");
        }

        this.totalWeight = effects.reduce(
            (total, entry) => total + entry.weight,
            0
        );

        if (
            !Number.isFinite(this.totalWeight) ||
            this.totalWeight <= 0
        ) {
            throw new RangeError("Invalid total weight");
        }
    }

    apply(context: SpellContext): void {
        let roll = this.random() * this.totalWeight;

        for (const entry of this.effects) {
            if (roll < entry.weight) {
                entry.effect.apply(context);
                return;
            }

            roll -= entry.weight;
        }
    }
}