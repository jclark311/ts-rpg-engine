import { Sprite } from "./Sprite";
import { ImageCache } from "./ImageCache";
import type { SpriteConfig } from "../Config/SpriteConfig";

export class SpriteFactory {
    private readonly configurations = new Map<string, SpriteConfig>();
    private readonly loadedImages = new Map<string, HTMLImageElement>();

    constructor(
        private readonly imageCache: ImageCache
    ) {}

    public register(
        config: SpriteConfig
    ): this {
        this.configurations.set(
            config.id,
            config
        );

        this.loadedImages.delete(config.id);

        return this;
    }

    public async preload(): Promise<void> {
        await Promise.all(
            [...this.configurations.values()]
                .map(async config => {

                    const image =
                        await this.imageCache.load(
                            config.src
                        );

                    this.loadedImages.set(
                        config.id,
                        image
                    );
                })
        );
    }

    public create(id: string): Sprite {
        const config = this.configurations.get(id);

        if (!config) {
            throw new Error(
                `Unknown sprite configuration: ${id}`
            );
        }

        const image = this.loadedImages.get(id);

        if (!image) {
            throw new Error(
                `Sprite image has not been preloaded: ${id}`
            );
        }

        return new Sprite(
            image,
            config
        );
    }

    public has(id: string): boolean {
        return this.configurations.has(id);
    }

    public isLoaded(id: string): boolean {
        return this.loadedImages.has(id);
    }
}