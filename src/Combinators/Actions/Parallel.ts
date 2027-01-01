import type { Action } from "./Action";
import { ParallelPolicy } from "./ParallelPolicy";

// export enum ParallelPolicy {
//     All = "all",
//     Any = "any",
//     Race = "race",
//     AllSettled = "all-settled"
// }

// export class Parallel<T> implements Action<T> {
//     constructor(
//         private readonly actions: readonly Action<T>[]
//     ) {}

//     async execute(context: T): Promise<void> {
//         await Promise.all(
//             this.actions.map(async action => {
//                 await action.execute(context);
//             })
//         );
//     }
// }

export class Parallel<T> implements Action<T> {
    constructor(
        private readonly actions: readonly Action<T>[],
        private readonly policy: ParallelPolicy =
            ParallelPolicy.All
    ) {}

    async execute(context: T): Promise<void> {
        if (this.actions.length === 0) {
            return;
        }

        const tasks = this.actions.map(
            async action => action.execute(context)
        );

        switch (this.policy) {
            case ParallelPolicy.All:
                await Promise.all(tasks);
                break;

            case ParallelPolicy.Any:
                await Promise.any(tasks);
                break;

            case ParallelPolicy.Race:
                await Promise.race(tasks);
                break;

            case ParallelPolicy.AllSettled:
                await Promise.allSettled(tasks);
                break;
        }
    }
}