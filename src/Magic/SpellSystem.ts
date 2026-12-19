// import { Character } from '../Character/Character';
// import { distance } from '../Core/Types';
// import { GameEventBus } from '../Core/GameEventBus';
// import { Spell, type SpellConfig } from './Spell';

// export class SpellSystem {
//   private spells = new Map<string, Spell>();

//   constructor(
//     configs: SpellConfig[],
//     private events: GameEventBus,
//   ) {
//     for (const config of configs) this.spells.set(config.id, new Spell(config));
//   }

//   async cast(
//     caster: Character,
//     id: string,
//     target: Character,
//     characters: readonly Character[],
//   ): Promise<boolean> {
//     const spell = this.spells.get(id);
//     if (
//       !spell ||
//       !caster.isAlive ||
//       !caster.config.spells.includes(id) ||
//       !target.isAlive ||
//       !characters.includes(caster) ||
//       !characters.includes(target)
//     )
//       return false;
//     const c = spell.config;
//     const eligible = (x: Character) =>
//       x.isAlive && (x.config.faction === caster.config.faction) === (c.target === 'ally');
//     if (
//       !eligible(target) ||
//       caster.mana < c.manaCost ||
//       distance(caster.position, target.position) > c.range
//     )
//       return false;
//     const targets =
//       c.radius === undefined
//         ? [target]
//         : characters.filter(
//             (x) => eligible(x) && distance(x.position, target.position) <= c.radius!,
//           );
//     caster.mana -= c.manaCost;
//     await spell.effect.run({ caster, targets, events: this.events });
//     this.events.emit('spell:cast', { caster: caster.id, spell: id });
//     return true;
//   }
// }
