export class Registry<TKey, TValue> {
    private readonly entries =
        new Map<TKey, TValue>();

    public register(
        key: TKey,

        value: TValue

    ): this {

        if (this.entries.has(key)) {

            throw new Error(
                `Duplicate registry key: ${String(key)}`
            );
        }

        this.entries.set(key, value);

        return this;
    }

    public get(key: TKey): TValue {

        if (!this.entries.has(key)) {

            throw new Error(
                `Unknown registry key: ${String(key)}`
            );
        }

        return this.entries.get(key)!;
    }

    public has(key: TKey): boolean {

        return this.entries.has(key);
    }

    public remove(key: TKey): boolean {

        return this.entries.delete(key);
    }

    public values(): TValue[] {

        return [...this.entries.values()];
    }

    public get size(): number {

        return this.entries.size;
    }

    public clear(): void {

        this.entries.clear();
    }
}