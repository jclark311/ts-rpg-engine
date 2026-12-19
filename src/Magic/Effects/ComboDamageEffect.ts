import type { SpellEffect } from "./SpellEffect";
import type { SpellContext } from "../SpellContext";

export interface SpellCombo {
    readonly sequence: readonly string[];
    readonly window: number;
    readonly multiplier: number;

    readonly bonusEffects?: readonly SpellEffect[];
}

export interface ComboDamageConfig {
    readonly power: number;
    readonly element: string;
    readonly combos: readonly SpellCombo[];
}

export class ComboDamageEffect implements SpellEffect {
    constructor(
        private readonly config: ComboDamageConfig
    ) {}

    apply(context: SpellContext): void {
        const combo = this.findCombo(context);

        const multiplier =
            combo?.multiplier ?? 1;

        const damage = Math.round(
            (
                this.config.power +
                context.caster.magicPower
            ) * multiplier
        );

        for (const target of context.targets) {
            if (target.isAlive) {
                target.takeDamage(
                    damage,
                    this.config.element
                );
            }
        }

        if (combo) {
            for (const effect of combo.bonusEffects ?? []) {
                effect.apply(context);
            }
        }
    }

    private findCombo(
        context: SpellContext
    ): SpellCombo | undefined {
        return this.config.combos
            .filter(combo =>
                context.caster.spellHistory.matchesSequence(
                    combo.sequence,
                    combo.window,
                    context.timestamp
                )
            )
            .sort(
                (a, b) => b.multiplier - a.multiplier
            )[0];
    }
}