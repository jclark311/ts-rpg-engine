import type { Predicate } from "./Predicate";

export class Or<T> implements Predicate<T> {
    constructor(
        private readonly predicates: readonly Predicate<T>[]
    ) {}

    test(context: T): boolean {
        return this.predicates.some(
            predicate => predicate.test(context)
        );
    }
}