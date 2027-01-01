import type { RandomGenerator } from "./RandomGenerator";

export class MathRandomGenerator implements RandomGenerator {
    next(): number {
        return Math.random();
    }
}