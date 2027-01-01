import { CombatSystem } from "./CombatSystem";
import type { CombatAction } from "./Actions/CombatAction";
import type { Combatant } from "./Combatant";
import type { CombatResult } from "./CombatResult";

export class EnemyCombatController {
    constructor(
        private readonly combat: CombatSystem,
        private readonly behavior: CombatAction
    ) {}

    public takeTurn(
        enemies: readonly Combatant[]
    ): CombatResult {

        return this.combat.execute(
            this.behavior,
            enemies.filter(enemy => enemy.isAlive)
        );
    }
}

// const lichController = new EnemyCombatController(
//     combat,
//     new ConditionalAction(
//         "lich-behavior",
//         "Lich Behavior",

//         context =>
//             context.actor.hp / context.actor.maxHp < 0.30,

//         wrathOfTheLich,

//         enemyAI
//     )
// );