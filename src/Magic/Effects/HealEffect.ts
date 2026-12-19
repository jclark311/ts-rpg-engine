import type { SpellEffect } from "./SpellEffect";
import type { SpellContext } from "../SpellContext";

export class HealEffect implements SpellEffect {
    constructor(
        private readonly power: number
    ) {}

    apply(context: SpellContext): void {
        const healing =
            this.power + context.caster.magicPower;

        for (const target of context.targets) {
            target.heal(healing);
        }
    }
}