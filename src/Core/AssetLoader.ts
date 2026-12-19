export class AssetLoader {

    static async json<T>(url: string): Promise<T> {
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(
                `Failed to load ${url}: ${response.status}`
            );
        }

        return await response.json() as T;
    }

    static image(url: string): Promise<HTMLImageElement> {
        return new Promise((resolve, reject) => {
            const image = new Image();

            image.onload = () => resolve(image);

            image.onerror = () => {
                reject(new Error(
                    `Failed to load image: ${url}`
                ));
            };

            image.src = url;
        });
    }
}