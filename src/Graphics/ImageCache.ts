export class ImageCache {
    private readonly images =
        new Map<string, Promise<HTMLImageElement>>();

    public load(src: string): Promise<HTMLImageElement> {
        const existing = this.images.get(src);

        if (existing) {
            return existing;
        }

        const promise = new Promise<HTMLImageElement>(
            (resolve, reject) => {
                const image = new Image();

                image.onload = () => resolve(image);

                image.onerror = () => {
                    reject(
                        new Error(
                            `Unable to load image: ${src}`
                        )
                    );
                };

                image.src = src;
            }
        ).catch(error => {
            this.images.delete(src);
            throw error;
        });

        this.images.set(src, promise);

        return promise;
    }

    public async preload(
        sources: readonly string[]
    ): Promise<void> {
        await Promise.all(
            sources.map(src => this.load(src))
        );
    }

    public has(src: string): boolean {
        return this.images.has(src);
    }

    public remove(src: string): void {
        this.images.delete(src);
    }

    public clear(): void {
        this.images.clear();
    }
}