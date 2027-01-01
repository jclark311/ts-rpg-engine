import type { Weight } from "./Weight";
import type { Predicate } from "../Predicates/Predicate";

export class ConditionalWeight<T> implements Weight<T> {
    constructor(
        private readonly condition: Predicate<T>,
        private readonly weight: Weight<T>
    ) {}

    evaluate(context: T): number {
        return this.condition.test(context)
            ? this.weight.evaluate(context)
            : 0;
    }
}