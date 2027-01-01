import type { CombatAction } from "../Actions/CombatAction";
import { CombatSystem } from "../CombatSystem";
import type { Combatant } from "../Combatant";
import type { Vector2 } from "../../Graphics/SpriteTypes";
import type { CombatResult } from "../CombatResult";

export class CombatTargetState {
    constructor(
        private readonly combat: CombatSystem,
        private readonly action: CombatAction
    ) {}

    public confirm(
        targets: readonly Combatant[],
        position?: Vector2
    ): CombatResult {

        return this.combat.execute(
            this.action,
            targets,
            position
        );
    }
}