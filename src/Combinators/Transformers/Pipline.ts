import type { Transformer } from "./Transformer";

export class Pipeline<T> implements Transformer<T> {
    constructor(
        private readonly transformers:
            readonly Transformer<T>[]
    ) {}

    transform(value: T): T {
        return this.transformers.reduce(
            (result, transformer) =>
                transformer.transform(result),
            value
        );
    }
}