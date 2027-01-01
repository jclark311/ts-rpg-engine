import type { Combatant } from "../Combatant";
import type { RandomSource } from "../../Core/RandomSource";

export interface DamageResult {
    readonly damage: number;
    readonly critical: boolean;
    readonly hit: boolean;
}

export interface DamageStrategy {
    calculate(
        attacker: Combatant,
        defender: Combatant,
        random: RandomSource
    ): DamageResult;
}