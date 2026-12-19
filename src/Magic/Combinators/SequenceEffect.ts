import type { SpellEffect } from "../Effects/SpellEffect";
import type { SpellContext } from "../SpellContext";

/**
 * SequenceEffect
 * Executes multiple effects in order.
 */
export class SequenceEffect implements SpellEffect {
    constructor(
        private readonly effects: readonly SpellEffect[]
    ) {}

    apply(context: SpellContext): void {
        for (const effect of this.effects) {
            effect.apply(context);
        }
    }
}