import type { SpriteConfig } from "../Config/SpriteConfig";

export class SpriteRegistry {
    private readonly configs =
        new Map<string, SpriteConfig>();

    public register(config: SpriteConfig): void {
        if (this.configs.has(config.id)) {
            throw new Error(
                `Sprite already registered: ${config.id}`
            );
        }

        this.configs.set(config.id, config);
    }

    public registerAll(
        configs: readonly SpriteConfig[]
    ): void {
        for (const config of configs) {
            this.register(config);
        }
    }

    public get(id: string): SpriteConfig {
        const config = this.configs.get(id);

        if (!config) {
            throw new Error(`Unknown sprite: ${id}`);
        }

        return config;
    }

    public has(id: string): boolean {
        return this.configs.has(id);
    }

    public getAll(): SpriteConfig[] {
        return Array.from(this.configs.values());
    }

    public async load(path: string): Promise<void> {
        const response = await fetch(path);

        if (!response.ok) {
            throw new Error(
                `Unable to load sprite definitions: ${path}`
            );
        }

        const configs: SpriteConfig[] =
            await response.json();

        this.registerAll(configs);
    }
}