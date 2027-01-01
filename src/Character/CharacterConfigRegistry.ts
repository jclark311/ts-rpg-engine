export class CharacterConfigRegistry<TConfig> {

    private readonly configurations =
        new Map<string, TConfig>();

    public register(
        id: string,
        config: TConfig
    ): this {

        if (this.configurations.has(id)) {

            throw new Error(
                `Duplicate character config: ${id}`
            );
        }

        this.configurations.set(id, config);

        return this;
    }

    public get(id: string): TConfig {

        const config =
            this.configurations.get(id);

        if (config === undefined) {

            throw new Error(
                `Unknown character config: ${id}`
            );
        }

        return config;
    }

    public has(id: string): boolean {

        return this.configurations.has(id);
    }

    public remove(id: string): void {

        this.configurations.delete(id);
    }

    public clear(): void {

        this.configurations.clear();
    }
}