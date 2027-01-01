import type { Combatant } from "./Combatant";

export class TurnManager<
    T extends Combatant = Combatant
> {

    private order: T[] = [];

    private index = 0;

    private currentRound = 1;

    public get round(): number {
        return this.currentRound;
    }

    public get current(): T | undefined {
        return this.order[this.index];
    }

    public initialize(
        combatants: readonly T[]
    ): void {

        this.order = combatants
            .filter(character => character.isAlive)
            .sort((a, b) =>
                b.getStat("speed") - a.getStat("speed")
            );

        this.index = 0;
        this.currentRound = 1;
    }

    public next(): T | undefined {

        if (this.order.length === 0) {
            return undefined;
        }

        for (let i = 0; i < this.order.length; i++) {

            this.index++;

            if (this.index >= this.order.length) {

                this.index = 0;
                this.currentRound++;
            }

            const character = this.current;

            if (character?.isAlive) {
                return character;
            }
        }

        return undefined;
    }
}

// export class TurnManager {

//     private order: Combatant[] = [];

//     private index = 0;

//     private currentRound = 1;

//     public get round(): number {
//         return this.currentRound;
//     }

//     public get current(): Combatant | undefined {
//         return this.order[this.index];
//     }

//     public initialize(
//         combatants: readonly Combatant[]
//     ): void {

//         this.order = combatants
//             .filter(character => character.isAlive)
//             .sort((a, b) =>
//                 b.getStat("speed") - a.getStat("speed")
//             );

//         this.index = 0;
//         this.currentRound = 1;
//     }

//     public next(): Combatant | undefined {

//         if (this.order.length === 0) {
//             return undefined;
//         }

//         for (let i = 0; i < this.order.length; i++) {

//             this.index++;

//             if (this.index >= this.order.length) {
//                 this.index = 0;
//                 this.currentRound++;
//             }

//             const character = this.current;

//             if (character?.isAlive) {
//                 return character;
//             }
//         }

//         return undefined;
//     }
// }