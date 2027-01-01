import type { Combatant } from "./Combatant";
import type { Vector2 } from "../Graphics/SpriteTypes";
import type { CombatEventPublisher } from "../Events/CombatEvents";
import type { SpellCastingPort } from "./SpellCastingPort";
import type { RandomSource } from "../Core/RandomSource";
import { GameClock } from "../Core/GameClock";

export interface CombatContext<
    T extends Combatant = Combatant
> {
    readonly actor: T;
    readonly targets: readonly T[];
    readonly combatants: readonly T[];
    readonly position?: Vector2;
    readonly round: number;
    readonly clock: GameClock;
    readonly events: CombatEventPublisher;
    readonly spells: SpellCastingPort<T>;
    readonly random: RandomSource;
}

// export interface CombatContext {
//     readonly actor: Combatant;
//     readonly targets: readonly Combatant[];
//     readonly combatants: readonly Combatant[];
//     readonly position?: Vector2;
//     readonly round: number;
//     readonly clock: GameClock;
//     readonly events: CombatEventPublisher;
//     readonly spells: SpellCastingPort;
//     readonly random: RandomSource;
// }