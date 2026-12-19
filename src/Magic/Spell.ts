import { Character } from '../Character/Character';
import { GameEventBus } from '../Core/GameEventBus';
import { type Operation, Sequence, Parallel, Weighted } from '../Patterns/Combinator';
import type { SpellContext } from './SpellContext';
import type { SpellDefinition } from './SpellDefinition';
import type { SpellEffect } from './Effects/SpellEffect';

// export type EffectConfig =
//   | { type: 'damage' | 'heal'; amount: number }
//   | { type: 'sequence' | 'parallel'; effects: EffectConfig[] }
//   | { type: 'weighted'; effects: { weight: number; effect: EffectConfig }[] };

// readonly id: string;
// readonly name: string;
// readonly description: string;
// readonly manaCost: number;
// readonly cooldown: number;
// export interface SpellConfig {
// 	id: string;
// 	name: string;
// 	description: string;
// 	manaCost: number;
// 	range: number;
// 	radius?: number;
// 	target: 'enemy' | 'ally';
// 	effect: EffectConfig;
// 	cooldown: number;
// }

// export interface SpellContext {
// 	caster: Character;
// 	targets: Character[];
// 	events: GameEventBus;
// }

// class AmountEffect implements Operation<SpellContext> {
//   constructor(
//     private type: 'damage' | 'heal',
//     private amount: number,
//   ) {
//     if (!Number.isFinite(amount) || amount < 0) {
//       throw Error('Invalid effect amount');
//     }
//   }

//   async run(c: SpellContext) {
//     for (const target of c.targets) {
//       const amount = this.type === 'damage' ? target.damage(this.amount) : target.heal(this.amount);

//     //   if (amount) {
//     //     c.events.emit(this.type === 'damage' ? 'combat:damage' : 'combat:heal', {
//     //       target: target.id,
//     //       amount,
//     //     });
//     //   }
//     }
//   }
// }

// export function createEffect(config: EffectConfig): Operation<SpellContext> {
//   switch (config.type) {
//     case 'damage':
//     case 'heal':
//       return new AmountEffect(config.type, config.amount);
//     case 'sequence':
//       return new Sequence(config.effects.map(createEffect));
//     case 'parallel':
//       return new Parallel(config.effects.map(createEffect));
//     case 'weighted':
//       return new Weighted(
//         config.effects.map((x) => ({
//           weight: x.weight,
//           operation: createEffect(x.effect),
//         })),
//       );
//   }
// }



export class Spell {
    constructor(
        public readonly definition: SpellDefinition,
        private readonly effects: readonly SpellEffect[]
    ) {}

    get id(): string {
        return this.definition.id;
    }

    get name(): string {
        return this.definition.name;
    }

    get manaCost(): number {
        return this.definition.manaCost;
    }

    get cooldown(): number {
        return this.definition.cooldown;
    }

	validate(
        context: SpellContext
    ): string | undefined {
        if (context.targets.length === 0) {
            return "No targets selected";
        }

        if (
            context.targets.some(
                target => !target.isAlive
            )
        ) {
            return "Invalid target";
        }

        return undefined;
    }

    execute(context: SpellContext): void {
        for (const effect of this.effects) {
            effect.apply(context);
        }
    }
}

// export class Spell {
// 	readonly effect: Operation<SpellContext>;

// 	constructor(readonly config: SpellConfig) {
// 		if (
// 			[config.manaCost, config.range, config.radius ?? 0].some((n) => !Number.isFinite(n) || n < 0)
// 		) {
// 			throw Error('Invalid spell');
// 		}

// 		this.effect = createEffect(config.effect);
// 	}

// 	get id(): string {
//         return this.config.id;
//     }

//     get name(): string {
//         return this.config.name;
//     }

//     get manaCost(): number {
//         return this.config.manaCost;
//     }

//     get cooldown(): number {
//         return this.config.cooldown;
//     }

//     execute(context: SpellContext): void {
// //         for (const effect of this.effects) {
// //             effect.apply(context);
// //         }
//     }
// }

// Creating a spell with Combinators

// Now you can create a fairly complex spell without introducing another spell subclass.
// Chaos Fireball
// const chaosFireball = new Spell(
//     {
//         id: "chaos-fireball",
//         name: "Chaos Fireball",
//         description: "Unpredictable elemental destruction.",
//         manaCost: 35,
//         cooldown: 5
//     },
//     [
//         new DamageEffect(40, "fire"),

//         new ChanceEffect(
//             0.30,
//             new ApplyStatusEffect("burn", 5)
//         ),

//         new WeightedEffect([
//             {
//                 weight: 60,
//                 effect: new DamageEffect(10, "fire")
//             },
//             {
//                 weight: 30,
//                 effect: new DamageEffect(20, "lightning")
//             },
//             {
//                 weight: 10,
//                 effect: new ApplyStatusEffect("stun", 3)
//             }
//         ])
//     ]
// );
