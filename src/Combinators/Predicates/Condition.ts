import type { Predicate } from "./Predicate";

export class Condition<T> implements Predicate<T> {
    constructor(
        private readonly predicate: (context: T) => boolean
    ) {}

    test(context: T): boolean {
        return this.predicate(context);
    }
}