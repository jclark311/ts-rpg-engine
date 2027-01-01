import type { DamageStrategy, DamageResult } from "./DamageStrategy";
import type { Combatant } from "../Combatant";
import type { RandomSource } from "../../Core/RandomSource";

export class PhysicalDamageStrategy implements DamageStrategy {

    public calculate(
        attacker: Combatant,
        defender: Combatant,
        random: RandomSource
    ): DamageResult {

        const attack = attacker.getStat("attack");
        const defense = defender.getStat("defense");

        const accuracy = attacker.getStat("accuracy");
        const evasion = defender.getStat("evasion");

        const criticalChance =
            attacker.getStat("criticalChance");

        const hitChance = Math.max(
            0.05,
            Math.min(0.99, accuracy - evasion)
        );

        if (random.next() >= hitChance) {
            return {
                damage: 0,
                critical: false,
                hit: false
            };
        }

        const critical = random.next() < criticalChance;

        const variance = 0.9 + random.next() * 0.2;

        const damage = Math.max(
            1,
            Math.floor(
                (attack - defense)
                * variance
                * (critical ? 2 : 1)
            )
        );

        return {
            damage,
            critical,
            hit: true
        };
    }
}