export class GameClock {
    private elapsed = 0;

    get time(): number {
        return this.elapsed;
    }

    update(deltaTime: number): void {
        if (
            !Number.isFinite(deltaTime) ||
            deltaTime < 0
        ) {
            throw new Error("Invalid delta time");
        }

        this.elapsed += deltaTime;
    }

    reset(): void {
        this.elapsed = 0;
    }
}