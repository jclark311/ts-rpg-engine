export interface RandomSource {
    next(): number;
}

export class DefaultRandomSource implements RandomSource {

    public next(): number {
        return Math.random();
    }
}

export class SeededRandomSource implements RandomSource {

    private seed: number;

    constructor(seed: number) {
        this.seed = seed >>> 0;
    }

    public next(): number {
        this.seed = (
            Math.imul(1664525, this.seed) + 1013904223
        ) >>> 0;

        return this.seed / 4294967296;
    }
}