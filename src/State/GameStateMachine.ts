import type { GameStateController } from "../Data/GameDependencies";

export interface GameState {
    readonly id: string;
    readonly allowsWorldUpdate: boolean;
    readonly allowsCombatUpdate: boolean;

    enter?(): void;
    exit?(): void;
    pause?(): void;
    resume?(): void;
    update(deltaTime: number): void;
    render(
        context: CanvasRenderingContext2D
    ): void;
}

export abstract class BaseGameState implements GameState {
    public abstract readonly id: string;
    public abstract readonly allowsWorldUpdate: boolean;
    public abstract readonly allowsCombatUpdate: boolean;

    public enter(): void {}
    public exit(): void {}
    public pause(): void {}
    public resume(): void {}
    public update(_deltaTime: number): void {}
    public render(
        _context: CanvasRenderingContext2D
    ): void {}
}

export class ExplorationState extends BaseGameState {
    public readonly id = "exploration";
    public readonly allowsWorldUpdate = true;
    public readonly allowsCombatUpdate = true;
}

export class CombatState extends BaseGameState {
    public readonly id = "combat";
    public readonly allowsWorldUpdate = false;
    public readonly allowsCombatUpdate = true;
}

export class MenuState extends BaseGameState {
    public readonly id = "menu";
    public readonly allowsWorldUpdate = false;
    public readonly allowsCombatUpdate = false;
}

export class DialogueState extends BaseGameState {
    public readonly id = "dialogue";
    public readonly allowsWorldUpdate = false;
    public readonly allowsCombatUpdate = false;
}

export class PauseState extends BaseGameState {
    public readonly id = "pause";
    public readonly allowsWorldUpdate = false;
    public readonly allowsCombatUpdate = false;

    public render(
        context: CanvasRenderingContext2D
    ): void {
        context.save();
        context.fillStyle = "rgba(0, 0, 0, 0.65)";

        context.fillRect(
            0,
            0,
            context.canvas.width,
            context.canvas.height
        );

        context.fillStyle = "#ffffff";

        context.font = "24px monospace";

        context.textAlign = "center";

        context.fillText(
            "Paused",
            context.canvas.width / 2,
            context.canvas.height / 2
        );

        context.restore();
    }
}


// ======================================================
// State stack
// ======================================================

export class GameStateMachine implements GameStateController {
    private readonly stack: GameState[] = [];

    constructor(
        initialState: GameState = new ExplorationState()
    ) {
        this.push(initialState);
    }

    public get currentState(): GameState | undefined {
        return this.stack[
            this.stack.length - 1
        ];
    }

    public get allowsWorldUpdate(): boolean {
        return this.currentState
            ?.allowsWorldUpdate ?? false;
    }

    public get allowsCombatUpdate(): boolean {
        return this.currentState
            ?.allowsCombatUpdate ?? false;
    }

    public get size(): number {
        return this.stack.length;
    }

    public push(state: GameState): void {
        this.currentState?.pause?.();
        this.stack.push(state);

        state.enter?.();
    }

    public pop(): GameState | undefined {
        if (this.stack.length <= 1) {
            return undefined;
        }

        const state = this.stack.pop();
        state?.exit?.();
        this.currentState?.resume?.();

        return state;
    }

    public replace(state: GameState): void {
        const previous = this.stack.pop();
        previous?.exit?.();
        this.stack.push(state);

        state.enter?.();
    }

    public clear(): void {
        while (this.stack.length > 0) {
            this.stack.pop()?.exit?.();
        }
    }

    public update(deltaTime: number): void {
        this.currentState?.update(deltaTime);
    }

    public render(
        context: CanvasRenderingContext2D
    ): void {
        for (const state of [...this.stack]) {
            state.render(context);
        }
    }
}