import type { CombatAction } from "./Actions/CombatAction";
import { AttackAction } from "./Actions/AttackAction";
import { CastSpellAction } from "./Actions/CastSpellAction";

import { SequenceAction } from "./Combinators/SequenceAction";
import { ParallelAction } from "./Combinators/ParallelAction";
import { ChanceAction } from "./Combinators/ChanceAction";
import { ConditionalAction } from "./Combinators/ConditionalAction";
import type { Combatant } from "./Combatant";

import type { DamageStrategy } from "./Strategies/DamageStrategy";

export class CombatActionFactory<
    T extends Combatant = Combatant
> {
    constructor(
        private readonly damageStrategy: DamageStrategy
    ) {}

    public attack(): CombatAction<T> {
        return new AttackAction<T>(
            this.damageStrategy
        );
    }

    public spell(spellId: string): CombatAction<T> {
        return new CastSpellAction<T>(spellId);
    }

    public doubleStrike(): CombatAction<T> {
        return new SequenceAction<T>(
            "double-strike",
            "Double Strike",
            [
                this.attack(),
                this.attack()
            ]
        );
    }

    public elementalFury(): CombatAction<T> {
        return new ParallelAction<T>(
            "elemental-fury",
            "Elemental Fury",
            [
                this.spell("fireball"),
                this.spell("ice-nova"),
                this.spell("lightningBolt")
            ]
        );
    }
}


// export class CombatActionFactory {
//     constructor(
//         private readonly damageStrategy: DamageStrategy
//     ) {}

//     public attack(): CombatAction {
//         return new AttackAction(this.damageStrategy);
//     }

//     public spell(spellId: string): CombatAction {
//         return new CastSpellAction(spellId);
//     }

//     public doubleStrike(): CombatAction {

//         return new SequenceAction(
//             "double-strike",
//             "Double Strike",
//             [
//                 this.attack(),
//                 this.attack()
//             ]
//         );
//     }

//     public spellblade(): CombatAction {

//         return new SequenceAction(
//             "spellblade",
//             "Spellblade",
//             [
//                 this.attack(),

//                 new ChanceAction(
//                     "fire-proc",
//                     "Fire Proc",
//                     0.40,
//                     this.spell("fireball")
//                 )
//             ]
//         );
//     }

//     public elementalFury(): CombatAction {

//         return new ParallelAction(
//             "elemental-fury",
//             "Elemental Fury",
//             [
//                 this.spell("fireball"),
//                 this.spell("ice-nova"),
//                 this.spell("lightning")
//             ]
//         );
//     }

//     public executionStrike(): CombatAction {

//         return new ConditionalAction(
//             "execution-strike",
//             "Execution Strike",

//             context => context.targets.some(target =>
//                 target.isAlive
//                 && target.teamId !== context.actor.teamId
//                 && target.hp / target.maxHp < 0.20
//             ),

//             this.spell("execute"),

//             this.attack()
//         );
//     }
// }

/**
 * Combining multiple combinators
 * You can now construct sophisticated combat abilities entirely through composition, 
 * without creating a dedicated subclass for each ability.
 * 
 * For example, a boss ability called Wrath of the Lich:
 */
// const wrathOfTheLich = new SequenceAction(
//     "wrath-of-the-lich",
//     "Wrath of the Lich",
//     [
//         new CastSpellAction("curse"),

//         new ParallelAction(
//             "elemental-destruction",
//             "Elemental Destruction",
//             [
//                 new CastSpellAction("ice-nova"),
//                 new CastSpellAction("poison-cloud")
//             ]
//         ),

//         new ConditionalAction(
//             "desperation",
//             "Desperation",

//             context =>
//                 context.actor.hp / context.actor.maxHp < 0.30,

//             new WeightedAction(
//                 "ultimate-spell",
//                 "Ultimate Spell",
//                 [
//                     {
//                         action: new CastSpellAction("meteor"),
//                         weight: 60
//                     },
//                     {
//                         action: new CastSpellAction("apocalypse"),
//                         weight: 40
//                     }
//                 ]
//             )
//         ),

//         new ChanceAction(
//             "life-drain-proc",
//             "Life Drain",
//             0.25,
//             new CastSpellAction("life-drain")
//         )
//     ]
// );