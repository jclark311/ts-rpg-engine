import type { SpellEffect } from "../Effects/SpellEffect";
import type { SpellContext } from "../SpellContext";

/**
 * ChanceEffect
 * Executes an effect based on probability.
 */
export class ChanceEffect implements SpellEffect {
    constructor(
        private readonly probability: number,
        private readonly effect: SpellEffect,
        private readonly random: () => number = Math.random
    ) {
        if (
            !Number.isFinite(probability) ||
            probability < 0 ||
            probability > 1
        ) {
            throw new RangeError("Invalid probability");
        }
    }

    apply(context: SpellContext): void {
        if (this.random() < this.probability) {
            this.effect.apply(context);
        }
    }
}