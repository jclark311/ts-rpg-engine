import type { SpellEffect } from "./SpellEffect";
import type { SpellContext } from "../SpellContext";

export class DamageEffect implements SpellEffect {
    constructor(
        private readonly power: number,
        private readonly element: string
    ) {}

    apply(context: SpellContext): void {
        const damage = this.power + context.caster.magicPower;

        for (const target of context.targets) {
            if (target.isAlive) {
                target.takeDamage(damage, this.element);
            }
        }
    }
}