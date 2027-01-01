// import { GameContext } from "../Core/GameContext";
// import { Character } from "../Character/Character";
// import { Sequence } from "../Combinators/Actions/Sequence";
// import { Weighted } from "../Combinators/Actions/Weighted";
// import type { TileInteractionContext } from "../World/Interactions/TileInteractionContext";
// import { CallbackAction } from "../World/Interactions/Actions/CallbackAction";
// import { TeleportAction } from "../World/Interactions/Actions/TeleportAction";

// type WorldContext = TileInteractionContext<Character>;

// export function registerTileInteractions(
//     game: GameContext
// ): void {

//     const interactions =
//         game.tilemapSystem.interactions;

//     // Portal
//     interactions.register({
//         id: "dungeon-portal",

//         position: {
//             x: 6,
//             y: 5
//         },

//         trigger: "interact",

//         action: new Sequence<WorldContext>([
//             new CallbackAction(() => {
//                 console.log("Portal activated");
//             }),

//             new TeleportAction<Character>({
//                 x: 1,
//                 y: 1
//             })
//         ])
//     });

//     // Treasure chest
//     interactions.register({
//         id: "treasure-chest",

//         position: {
//             x: 5,
//             y: 2
//         },

//         trigger: "interact",

//         once: true,

//         action: new Weighted<WorldContext>([
//             {
//                 weight: 70,

//                 action: new CallbackAction(context => {
//                     console.log(
//                         context.entity.id,
//                         "found a healing potion"
//                     );
//                 })
//             },
//             {
//                 weight: 25,

//                 action: new CallbackAction(context => {
//                     console.log(
//                         context.entity.id,
//                         "found a magic sword"
//                     );
//                 })
//             },
//             {
//                 weight: 5,

//                 action: new CallbackAction(context => {
//                     console.log(
//                         context.entity.id,
//                         "found a legendary artifact"
//                     );
//                 })
//             }
//         ])
//     });
// }

// // const flamingTripleStrike = ActionBuilder
// //     .from<CombatContext>(new AttackAction())
// //     .then(new FireAction(10))
// //     .repeat(3)
// //     .when(targetIsAlive)
// //     .build();

// // const healingStrike = ActionBuilder
// //     .from<CombatContext>(new AttackAction())
// //     .then(new HealAction(15))
// //     .build();



// // import { GameContext } from "../Core/GameContext";
// // import { Character } from "../Character/Character";

// // import { Sequence, Weighted } from "../Patterns/Combinator";
// // // import { Sequence } from "../Combinators/Sequence";
// // // import { Weighted } from "../Combinators/Weighted";

// // import type { TileInteractionContext }
// //     from "../World/Interactions/TileInteractionContext";

// // import { CallbackAction }
// //     from "../World/Interactions/Actions/CallbackAction";

// // import { TeleportAction }
// //     from "../World/Interactions/Actions/TeleportAction";

// // type WorldContext =
// //     TileInteractionContext<Character>;

// // export function registerTileInteractions(
// //     game: GameContext
// // ): void {

// //     const interactions =
// //         game.tilemapSystem.interactions;

// //     // Portal
// //     interactions.register({
// //         id: "dungeon-portal",

// //         position: {
// //             x: 6,
// //             y: 5
// //         },

// //         trigger: "interact",

// //         action: new Sequence<WorldContext>([
// //             new CallbackAction(() => {
// //                 console.log("Portal activated");
// //             }),

// //             new TeleportAction<Character>({
// //                 x: 1,
// //                 y: 1
// //             })
// //         ])
// //     });

// //     // Treasure chest
// //     interactions.register({
// //         id: "treasure-chest",

// //         position: {
// //             x: 5,
// //             y: 2
// //         },

// //         trigger: "interact",

// //         once: true,

// //         action: new Weighted<WorldContext>([
// //             {
// //                 weight: 70,

// //                 action: new CallbackAction(context => {
// //                     console.log(
// //                         context.entity.id,
// //                         "found a healing potion"
// //                     );
// //                 })
// //             },
// //             {
// //                 weight: 25,

// //                 action: new CallbackAction(context => {
// //                     console.log(
// //                         context.entity.id,
// //                         "found a magic sword"
// //                     );
// //                 })
// //             },
// //             {
// //                 weight: 5,

// //                 action: new CallbackAction(context => {
// //                     console.log(
// //                         context.entity.id,
// //                         "found a legendary artifact"
// //                     );
// //                 })
// //             }
// //         ])
// //     });
// // }