import type { SpellEffect } from "../Effects/SpellEffect";
import type { SpellContext } from "../SpellContext";

/**
 * ConditionalEffect
 * Executes an effect only when a condition is satisfied.
 */
export class ConditionalEffect implements SpellEffect {
    constructor(
        private readonly condition:
            (context: SpellContext) => boolean,

        private readonly effect: SpellEffect
    ) {}

    apply(context: SpellContext): void {
        if (this.condition(context)) {
            this.effect.apply(context);
        }
    }
}