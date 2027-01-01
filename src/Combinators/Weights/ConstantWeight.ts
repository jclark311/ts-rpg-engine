import type { Weight } from "./Weight";

export class ConstantWeight<T> implements Weight<T> {
    constructor(
        private readonly weight: number
    ) {}

    evaluate(context: T): number {
        return this.weight;
    }
}

