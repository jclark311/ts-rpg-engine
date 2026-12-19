import type { SpellEffect } from "../Effects/SpellEffect";
import type { SpellContext } from "../SpellContext";

export class AoETargetingEffect implements SpellEffect {
    constructor(
        private readonly radius: number,
        private readonly effects: readonly SpellEffect[],
        private readonly friendlyFire: boolean = false
    ) {}

    apply(context: SpellContext): void {
        const center =
            context.position ??
            context.targets[0]?.position ??
            context.caster.position;

        const targets = context.targeting
            .getCharactersInRadius(
                center,
                this.radius
            )
            .filter(target =>
                target.isAlive &&
                (
                    this.friendlyFire ||
                    context.targeting.isEnemy(
                        context.caster,
                        target
                    )
                )
            );

        const areaContext: SpellContext = {
            ...context,
            targets: [...new Set(targets)]
        };

        for (const effect of this.effects) {
            effect.apply(areaContext);
        }
    }
}

// const apocalypse = new Spell(
//     {
//         id: "apocalypse",
//         name: "Apocalypse",
//         description:
//             "Devastates an area with fire and burning damage.",
//         manaCost: 80,
//         cooldown: 20
//     },
//     [
//         new AoETargetingEffect(
//             5,
//             [
//                 new ComboDamageEffect({
//                     power: 100,
//                     element: "fire",
//                     combos: [
//                         {
//                             sequence: [
//                                 "fireball",
//                                 "inferno"
//                             ],
//                             window: 10,
//                             multiplier: 2.5
//                         }
//                     ]
//                 }),

//                 new DoTDamageEffect(
//                     "apocalypse-burn",
//                     {
//                         power: 20,
//                         element: "fire",
//                         duration: 10,
//                         interval: 2,
//                         magicScaling: 0.5,
//                         stacking: "refresh",
//                         maxStacks: 1
//                     }
//                 ),

//                 new ChanceEffect(
//                     0.25,
//                     new ApplyStatusEffect(
//                         "stun",
//                         3
//                     )
//                 )
//             ]
//         )
//     ]
// );