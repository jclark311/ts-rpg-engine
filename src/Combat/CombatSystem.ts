import { Character } from '../Character/Character';
import { distance } from '../Core/Types';
import { GameEventBus } from '../Core/GameEventBus';
// import { SpellSystem } from '../Magic/SpellSystem';
import { SpellCastingSystem } from '../Magic/Systems/SpellCastingSystem';

import type { Combatant } from "./Combatant";
import type { Vector2 } from '../Graphics/SpriteTypes';
import type { CombatContext } from "./CombatContext";
import type { CombatEventPublisher } from "../Events/CombatEvents";
import type { CombatAction } from "./Actions/CombatAction";
import type { CombatResult } from "./CombatResult";
import { CombatPhase } from "./States/CombatPhase";
import type { SpellCastingPort } from "./SpellCastingPort";
import { TurnManager } from "./TurnManager";

import { GameClock } from "../Core/GameClock";
import type { RandomSource } from "../Core/RandomSource";

export class CombatSystem<
    T extends Combatant = Combatant
> {
    private combatants: T[] = [];
    private readonly turns = new TurnManager<T>();
	    // private combatants: Combatant[] = [];
    private defeated = new Set<string>();
//     private readonly turns = new TurnManager();

    private currentPhase = CombatPhase.Idle;

    constructor(
		private readonly events: GameEventBus,
        // private readonly events: CombatEventPublisher,
        private readonly spells: SpellCastingPort<T>,
        private readonly clock: GameClock,
        private readonly random: RandomSource,
        private readonly playerTeamId = "player"
    ) {}

    public get currentActor(): T | undefined {
        return this.turns.current;
    }

    // Remaining implementation...
	public get phase(): CombatPhase {
        return this.currentPhase;
    }


    public get round(): number {
        return this.turns.round;
    }

    public get active(): boolean {
        return [
            CombatPhase.Starting,
            CombatPhase.AwaitingAction,
            CombatPhase.ResolvingAction,
            CombatPhase.EndingTurn
        ].includes(this.currentPhase);
    }

    public start(
        combatants: readonly T[]
    ): void {
        if (this.active) {
            throw new Error("Combat is already active.");
        }

        if (
            new Set(combatants.map(c => c.id)).size
            !== combatants.length
        ) {
            throw new Error("Duplicate combatant IDs.");
        }

        this.currentPhase = CombatPhase.Starting;

        this.combatants = [...combatants];

        this.defeated.clear();

        this.turns.initialize(this.combatants);

        this.events.publish("combat:started", {
            combatants: [...this.combatants]
        });

        if (!this.checkCombatEnd()) {
            this.beginTurn();
        }
    }

    private beginTurn(): void {
        const actor = this.currentActor;

        if (!actor?.isAlive) {
            this.endTurn();
            return;
        }

        this.currentPhase = CombatPhase.AwaitingAction;

        this.events.publish("combat:turn-started", {
            actor,
            round: this.round
        });
    }

    public execute(
        action: CombatAction,
        targets: readonly T[],
        position?: Vector2
    ): CombatResult {

        if (
            this.currentPhase !== CombatPhase.AwaitingAction
        ) {
            return {
                actionId: action.id,
                status: "failure",
                message: "Combat is not awaiting an action."
            };
        }

        const actor = this.currentActor;

        if (!actor?.isAlive) {
            return {
                actionId: action.id,
                status: "failure",
                message: "No active combatant."
            };
        }

        if (
            targets.some(target =>
                !this.combatants.includes(target)
            )
        ) {
            return {
                actionId: action.id,
                status: "failure",
                message: "Invalid combat target."
            };
        }

        const context: CombatContext<T> = {
            actor,
            targets: [...new Set(targets)],
            combatants: [...this.combatants],
            position,
            round: this.round,
            clock: this.clock,
            events: this.events,
            spells: this.spells,
            random: this.random
        };

        if (!action.canExecute(context)) {
            return {
                actionId: action.id,
                status: "failure",
                message: "Action validation failed."
            };
        }

        this.currentPhase = CombatPhase.ResolvingAction;

        this.events.publish("combat:action-started", {
            actionId: action.id,
            actor
        });

        let result: CombatResult;

        try {
            result = action.execute(context);
        } catch (error) {
            // Do not automatically retry a partially
            // executed action that may have changed state.
            this.endTurn();
            throw error;
        }

        this.events.publish("combat:action-completed", {
            actor,
            result
        });

        this.checkDefeatedCombatants();

        if (!this.checkCombatEnd()) {
            this.endTurn();
        }

        return result;
    }

    private endTurn(): void {

        this.currentPhase = CombatPhase.EndingTurn;

        const actor = this.currentActor;

        if (actor) {
            this.events.publish("combat:turn-ended", {
                actor,
                round: this.round
            });
        }

        if (this.checkCombatEnd()) {
            return;
        }

        if (this.turns.next()) {
            this.beginTurn();
        }
    }

    private checkDefeatedCombatants(): void {

        for (const character of this.combatants) {

            if (character.isAlive) {
                this.defeated.delete(character.id);
                continue;
            }

            if (!this.defeated.has(character.id)) {

                this.defeated.add(character.id);

                this.events.publish(
                    "combat:character-defeated",
                    { character }
                );
            }
        }
    }

    private checkCombatEnd(): boolean {

        const livingTeams = new Set(
            this.combatants
                .filter(character => character.isAlive)
                .map(character => character.teamId)
        );

        if (livingTeams.size > 1) {
            return false;
        }

        const winningTeam =
            [...livingTeams][0] ?? null;

        this.currentPhase = winningTeam === null
            ? CombatPhase.Draw
            : winningTeam === this.playerTeamId
                ? CombatPhase.Victory
                : CombatPhase.Defeat;

        this.events.publish("combat:ended", {
            winningTeam
        });

        return true;
    }

    public update(): void {

        if (
            this.currentPhase !== CombatPhase.AwaitingAction
        ) {
            return;
        }

        // Detect changes caused by scheduled spell effects,
        // damage-over-time, poison, or other engine systems.

        this.checkDefeatedCombatants();

        if (this.checkCombatEnd()) {
            return;
        }

        if (!this.currentActor?.isAlive) {
            this.endTurn();
        }
    }
}

// export class CombatSystem {
//     private combatants: Combatant[] = [];
//     private defeated = new Set<string>();
//     private readonly turns = new TurnManager();

//     private currentPhase = CombatPhase.Idle;

//     constructor(
//         private readonly events: CombatEventPublisher,
//         private readonly spells: SpellCastingPort,
//         private readonly clock: GameClock,
//         private readonly random: RandomSource,
//         private readonly playerTeamId = "player"
//     ) {}

//     public get phase(): CombatPhase {
//         return this.currentPhase;
//     }

//     public get currentActor(): Combatant | undefined {
//         return this.turns.current;
//     }

//     public get round(): number {
//         return this.turns.round;
//     }

//     public get active(): boolean {

//         return [
//             CombatPhase.Starting,
//             CombatPhase.AwaitingAction,
//             CombatPhase.ResolvingAction,
//             CombatPhase.EndingTurn
//         ].includes(this.currentPhase);
//     }

//     public start(
//         combatants: readonly Combatant[]
//     ): void {

//         if (this.active) {
//             throw new Error("Combat is already active.");
//         }

//         if (
//             new Set(combatants.map(c => c.id)).size
//             !== combatants.length
//         ) {
//             throw new Error("Duplicate combatant IDs.");
//         }

//         this.currentPhase = CombatPhase.Starting;

//         this.combatants = [...combatants];

//         this.defeated.clear();

//         this.turns.initialize(this.combatants);

//         this.events.publish("combat:started", {
//             combatants: [...this.combatants]
//         });

//         if (!this.checkCombatEnd()) {
//             this.beginTurn();
//         }
//     }

//     private beginTurn(): void {

//         const actor = this.currentActor;

//         if (!actor?.isAlive) {
//             this.endTurn();
//             return;
//         }

//         this.currentPhase = CombatPhase.AwaitingAction;

//         this.events.publish("combat:turn-started", {
//             actor,
//             round: this.round
//         });
//     }

//     public execute(
//         action: CombatAction,
//         targets: readonly Combatant[],
//         position?: Vector2
//     ): CombatResult {

//         if (
//             this.currentPhase !== CombatPhase.AwaitingAction
//         ) {
//             return {
//                 actionId: action.id,
//                 status: "failure",
//                 message: "Combat is not awaiting an action."
//             };
//         }

//         const actor = this.currentActor;

//         if (!actor?.isAlive) {
//             return {
//                 actionId: action.id,
//                 status: "failure",
//                 message: "No active combatant."
//             };
//         }

//         if (
//             targets.some(target =>
//                 !this.combatants.includes(target)
//             )
//         ) {
//             return {
//                 actionId: action.id,
//                 status: "failure",
//                 message: "Invalid combat target."
//             };
//         }

//         const context: CombatContext = {
//             actor,
//             targets: [...new Set(targets)],
//             combatants: [...this.combatants],
//             position,
//             round: this.round,
//             clock: this.clock,
//             events: this.events,
//             spells: this.spells,
//             random: this.random
//         };

//         if (!action.canExecute(context)) {
//             return {
//                 actionId: action.id,
//                 status: "failure",
//                 message: "Action validation failed."
//             };
//         }

//         this.currentPhase = CombatPhase.ResolvingAction;

//         this.events.publish("combat:action-started", {
//             actionId: action.id,
//             actor
//         });

//         let result: CombatResult;

//         try {
//             result = action.execute(context);
//         } catch (error) {
//             // Do not automatically retry a partially
//             // executed action that may have changed state.
//             this.endTurn();
//             throw error;
//         }

//         this.events.publish("combat:action-completed", {
//             actor,
//             result
//         });

//         this.checkDefeatedCombatants();

//         if (!this.checkCombatEnd()) {
//             this.endTurn();
//         }

//         return result;
//     }

//     private endTurn(): void {

//         this.currentPhase = CombatPhase.EndingTurn;

//         const actor = this.currentActor;

//         if (actor) {
//             this.events.publish("combat:turn-ended", {
//                 actor,
//                 round: this.round
//             });
//         }

//         if (this.checkCombatEnd()) {
//             return;
//         }

//         if (this.turns.next()) {
//             this.beginTurn();
//         }
//     }

//     private checkDefeatedCombatants(): void {

//         for (const character of this.combatants) {

//             if (character.isAlive) {
//                 this.defeated.delete(character.id);
//                 continue;
//             }

//             if (!this.defeated.has(character.id)) {

//                 this.defeated.add(character.id);

//                 this.events.publish(
//                     "combat:character-defeated",
//                     { character }
//                 );
//             }
//         }
//     }

//     private checkCombatEnd(): boolean {

//         const livingTeams = new Set(
//             this.combatants
//                 .filter(character => character.isAlive)
//                 .map(character => character.teamId)
//         );

//         if (livingTeams.size > 1) {
//             return false;
//         }

//         const winningTeam =
//             [...livingTeams][0] ?? null;

//         this.currentPhase = winningTeam === null
//             ? CombatPhase.Draw
//             : winningTeam === this.playerTeamId
//                 ? CombatPhase.Victory
//                 : CombatPhase.Defeat;

//         this.events.publish("combat:ended", {
//             winningTeam
//         });

//         return true;
//     }

//     public update(): void {

//         if (
//             this.currentPhase !== CombatPhase.AwaitingAction
//         ) {
//             return;
//         }

//         // Detect changes caused by scheduled spell effects,
//         // damage-over-time, poison, or other engine systems.

//         this.checkDefeatedCombatants();

//         if (this.checkCombatEnd()) {
//             return;
//         }

//         if (!this.currentActor?.isAlive) {
//             this.endTurn();
//         }
//     }
// }

// export class CombatSystem {
// 	constructor(
// 		// private spellCastingSystem
// 		// private spells: SpellSystem,
// 		private events: GameEventBus,
// 		private characters: () => Character[],
// 	) {}

// 	attack(a: Character, b: Character) {
// 		const roster = this.characters();
// 		if (
// 			!roster.includes(a) ||
// 			!roster.includes(b) ||
// 			!a.isAlive ||
// 			!b.isAlive ||
// 			a.config.faction === b.config.faction ||
// 			distance(a.position, b.position) !== 1
// 		) return false;

// 		const amount = b.damage(Math.max(1, a.config.attack - b.config.defense));
// 		// this.events.publish('combat:damage', { target: b.id, amount });
// 		return true;
// 	}

// 	// cast(a: Character, id: string, b: Character) {
// 	// 	return this.spells.cast(a, id, b, this.characters());
// 	// }
// }
