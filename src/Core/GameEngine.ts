import { GameContext } from "./GameContext";

export enum GameEngineState {
    Stopped = "stopped",
    Running = "running",
    Paused = "paused"
}

export interface GameEngineStatistics {
    fps: number;
    frameTime: number;
    updateCount: number;
    frameCount: number;
    droppedSimulationTime: number;
}

export class GameEngine {
    // --------------------------------------------------
    // Configuration
    // --------------------------------------------------
    private readonly fixedDeltaTime: number;
    private readonly maxDeltaTime: number;
    private readonly maxUpdatesPerFrame = 8;

    // --------------------------------------------------
    // Engine state
    // --------------------------------------------------
    private engineState = GameEngineState.Stopped;
    private animationFrameId: number | null = null;
    private lastFrameTime: number | null = null;
    private accumulator = 0;

    // --------------------------------------------------
    // Statistics
    // --------------------------------------------------
    private currentFPS = 0;
    private frameTime = 0;
    private frameCount = 0;
    private updateCount = 0;
    private fpsFrameCount = 0;
    private fpsElapsedTime = 0;
    private droppedSimulationTime = 0;

    // --------------------------------------------------
    // Constructor
    // --------------------------------------------------
    constructor(
        private readonly game: GameContext
    ) {
        const targetFPS = game.config.targetFPS;
        const maxDeltaTime = game.config.maxDeltaTime;

        if (
            !Number.isFinite(targetFPS) ||
            targetFPS <= 0
        ) {
            throw new Error(
                "targetFPS must be a positive number."
            );
        }

        if (
            !Number.isFinite(maxDeltaTime) ||
            maxDeltaTime <= 0
        ) {
            throw new Error(
                "maxDeltaTime must be a positive number."
            );
        }

        this.fixedDeltaTime = 1 / targetFPS;
        this.maxDeltaTime = maxDeltaTime;
    }

    // --------------------------------------------------
    // Accessors
    // --------------------------------------------------
    public get state(): GameEngineState {
        return this.engineState;
    }

    public get isRunning(): boolean {
        return this.engineState ===
            GameEngineState.Running;
    }

    public get isPaused(): boolean {
        return this.engineState ===
            GameEngineState.Paused;
    }

    public get fps(): number {
        return this.currentFPS;
    }

    public get deltaTime(): number {
        return this.fixedDeltaTime;
    }

    public get statistics(): GameEngineStatistics {
        return {
            fps: this.currentFPS,
            frameTime: this.frameTime,
            updateCount: this.updateCount,
            frameCount: this.frameCount,
            droppedSimulationTime:
                this.droppedSimulationTime
        };
    }

    // --------------------------------------------------
    // Start
    // --------------------------------------------------

    public start(): void {
        if (this.isRunning) {
            return;
        }

        if (this.game.isDisposed) {

            throw new Error(
                "Cannot start a disposed game."
            );
        }

        if (!this.game.isInitialized) {
            throw new Error(
                "Cannot start an uninitialized game."
            );
        }

        if (this.isPaused) {

            this.resume();

            return;
        }

        this.resetTiming();

        this.resetStatistics();

        this.engineState = GameEngineState.Running;

        this.scheduleNextFrame();
    }

    // --------------------------------------------------
    // Stop
    // --------------------------------------------------

    public stop(): void {
        this.engineState = GameEngineState.Stopped;

        this.cancelScheduledFrame();
        this.resetTiming();

        this.game.input.clear();
    }

    // --------------------------------------------------
    // Pause
    // --------------------------------------------------

    public pause(): void {
        if (!this.isRunning) {
            return;
        }

        this.engineState = GameEngineState.Paused;

        this.cancelScheduledFrame();

        this.resetTiming();

        this.game.input.clear();
    }

    // --------------------------------------------------
    // Resume
    // --------------------------------------------------
    public resume(): void {
        if (!this.isPaused) {
            return;
        }

        if (this.game.isDisposed) {
            return;
        }

        this.resetTiming();

        this.fpsElapsedTime = 0;
        this.fpsFrameCount = 0;

        this.engineState = GameEngineState.Running;

        this.scheduleNextFrame();
    }

    // --------------------------------------------------
    // Main game loop
    // --------------------------------------------------
    private readonly loop = (
        timestamp: number
    ): void => {
        this.animationFrameId = null;

        if (!this.isRunning) {
            return;
        }

        try {
            // Initialize the timestamp on the
            // first frame.
            if (this.lastFrameTime === null) {
                this.lastFrameTime = timestamp;
            }

            // requestAnimationFrame timestamps
            // are measured in milliseconds.
            const rawDeltaTime = Math.max(
                0,
                (
                    timestamp -
                    this.lastFrameTime
                ) / 1000
            );

            this.lastFrameTime = timestamp;
            this.frameTime = rawDeltaTime * 1000;

            // Prevent large simulation jumps after
            // browser stalls or inactive tabs.
            const deltaTime = Math.min(
                rawDeltaTime,
                this.maxDeltaTime
            );

            this.droppedSimulationTime +=
                rawDeltaTime - deltaTime;

            this.accumulator += deltaTime;

            // ==========================================
            // Fixed-timestep updates
            // ==========================================
            let updates = 0;

            while (
                this.accumulator >= this.fixedDeltaTime &&
                updates < this.maxUpdatesPerFrame &&
                this.isRunning
            ) {
                this.update(this.fixedDeltaTime);

                this.accumulator -= this.fixedDeltaTime;

                updates++;

                this.updateCount++;
            }

            if (!this.isRunning) {
                this.resetTiming();

                return;
            }

            // Prevent the spiral of death when
            // updates cannot keep up with real time.
            if (
                updates === this.maxUpdatesPerFrame &&
                this.accumulator >= this.fixedDeltaTime
            ) {
                const remainder =
                    this.accumulator %
                    this.fixedDeltaTime;

                this.droppedSimulationTime +=
                    this.accumulator - remainder;

                this.accumulator = remainder;
            }

            // ==========================================
            // Render interpolation
            // ==========================================
            const interpolation = Math.max(
                0,
                Math.min(
                    1,
                    this.accumulator /
                        this.fixedDeltaTime
                )
            );

            this.updateStatistics(rawDeltaTime);

            this.render(interpolation);

            this.frameCount++;

            // ==========================================
            // Schedule the next frame
            // ==========================================
            if (this.isRunning) {
                this.scheduleNextFrame();
            }

        } catch (error) {
            this.stop();

            console.error(
                "Game engine encountered an error:",
                error
            );

            throw error;
        }
    };

    // --------------------------------------------------
    // Update
    // --------------------------------------------------
    private update(deltaTime: number): void {
        this.game.update(deltaTime);
    }

    // --------------------------------------------------
    // Render
    // --------------------------------------------------
    private render(interpolation: number): void {
        this.game.render(interpolation);
    }

    // --------------------------------------------------
    // Single simulation step
    // --------------------------------------------------
    public step(): void {

        if (this.isRunning) {

            throw new Error(
                "Pause the engine before stepping."
            );
        }

        if (
            !this.game.isInitialized ||
            this.game.isDisposed
        ) {
            return;
        }

        this.update(this.fixedDeltaTime);

        this.updateCount++;

        this.render(0);

        this.frameCount++;
    }

    // --------------------------------------------------
    // Manual rendering
    // --------------------------------------------------
    public renderFrame(): void {
        if (
            !this.game.isInitialized ||
            this.game.isDisposed
        ) {
            return;
        }

        this.render(0);
    }

    // --------------------------------------------------
    // Frame scheduling
    // --------------------------------------------------
    private scheduleNextFrame(): void {

        if (this.animationFrameId !== null) {
            return;
        }

        this.animationFrameId =
            requestAnimationFrame(this.loop);
    }

    private cancelScheduledFrame(): void {

        if (this.animationFrameId === null) {
            return;
        }

        cancelAnimationFrame(
            this.animationFrameId
        );

        this.animationFrameId = null;
    }

    // --------------------------------------------------
    // FPS calculation
    // --------------------------------------------------
    private updateStatistics(
        deltaTime: number
    ): void {

        this.fpsFrameCount++;

        this.fpsElapsedTime += deltaTime;

        if (this.fpsElapsedTime >= 1) {

            this.currentFPS =
                this.fpsFrameCount /
                this.fpsElapsedTime;

            this.fpsFrameCount = 0;

            this.fpsElapsedTime = 0;
        }
    }

    // --------------------------------------------------
    // Reset timing
    // --------------------------------------------------
    private resetTiming(): void {
        this.lastFrameTime = null;
        this.accumulator = 0;
    }

    // --------------------------------------------------
    // Reset statistics
    // --------------------------------------------------
    private resetStatistics(): void {
        this.currentFPS = 0;
        this.frameTime = 0;
        this.frameCount = 0;
        this.updateCount = 0;
        this.fpsFrameCount = 0;
        this.fpsElapsedTime = 0;
        this.droppedSimulationTime = 0;
    }
}
