import type { Predicate } from "./Predicate";

export class And<T> implements Predicate<T> {
    constructor(
        private readonly predicates: readonly Predicate<T>[]
    ) {}

    test(context: T): boolean {
        return this.predicates.every(
            predicate => predicate.test(context)
        );
    }
}