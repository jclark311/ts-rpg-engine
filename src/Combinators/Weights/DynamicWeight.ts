import type { Weight } from "./Weight";

export class DynamicWeight<T> implements Weight<T> {
    constructor(
        private readonly evaluator: (context: T) => number
    ) {}

    evaluate(context: T): number {
        return this.evaluator(context);
    }
}

