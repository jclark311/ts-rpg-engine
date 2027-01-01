import type { Predicate } from "./Predicate";

export class Not<T> implements Predicate<T> {
    constructor(
        private readonly predicate: Predicate<T>
    ) {}

    test(context: T): boolean {
        return !this.predicate.test(context);
    }
}