import type { ActorDefinition } from '../utils/Types';
// import Dice from '../Core/Dice';
// import { statGrowth } from './StatDefs';

// export const partyMemberDefs: Record<string, ActorDefinition> = {
//     hero: {
//         id: 'hero',
//         name: 'Seven',
//         portrait: 'hero_portrait.png',
//         actions: ['attack', 'item', 'flee'],
//         level: 0,
//         stats: {
//             hp_now: 36,
//             hp_max: 36,
//             mp_now: 5,
//             mp_max: 5,
//             strength: 10,
//             speed: 16,
//             intelligence: 10
//         },
//         actionGrowth: {
//             5: { special: ['slash'] }
//         },
//         statGrowth: {
//             hp_max: Dice.create('2d25+25'),
//             mp_max: Dice.create('1d5+2'),
//             strength: statGrowth.fast,
//             speed: statGrowth.fast,
//             intelligence: statGrowth.med
//         },
//     },
//     thief: {
//         id: 'thief',
//         name: 'Jude',
//         portrait: 'thief_portrait.png',
//         actions: ['attack', 'item', 'flee'],
//         level: 0,
//         stats: {
//             hp_now: 34,
//             hp_max: 34,
//             mp_now: 5,
//             mp_max: 5,
//             strength: 10,
//             speed: 15,
//             intelligence: 10
//         },
//         actionGrowth: { 2: { special: ['steal'] } },
//         statGrowth: {
//             hp_max: Dice.create('2d25+15'),
//             mp_max: Dice.create('2d10+5'),
//             strength: statGrowth.med,
//             speed: statGrowth.fast,
//             intelligence: statGrowth.med },
//     },
//     mage: {
//         id: 'mage',
//         name: 'Ermis',
//         portrait: 'mage_portrait.png',
//         actions: ['attack', 'item', 'flee'],
//         magic: [],
//         level: 0,
//         stats: {
//             hp_now: 32,
//             hp_max: 32,
//             mp_now: 10,
//             mp_max: 10,
//             strength: 8,
//             speed: 10,
//             intelligence: 20 },
//         actionGrowth: {
//             1: { magic: ['bolt'] },
//             2: { magic: ['fire', 'ice'] },
//             4: { magic: ['burn'] }
//         },
//         statGrowth: {
//             hp_max: Dice.create('2d25+18'),
//             mp_max: Dice.create('1d5+2'),
//             strength: statGrowth.med,
//             speed: statGrowth.med,
//             intelligence: statGrowth.fast
//         },
//     },
// };
