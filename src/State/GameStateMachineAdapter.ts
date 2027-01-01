// import {
//     GameStateController
// } from "../Core/GameDependencies";
import type { GameStateController } from "../Data/GameDependencies";
import type { GameStatePolicy } from "./GameStatePolicy";

export interface PolicyState extends GameStatePolicy {}

export interface PolicyStateMachine {

    readonly currentState: PolicyState | undefined;

    update(deltaTime: number): void;

    render(context: CanvasRenderingContext2D): void;
}

export class GameStateMachineAdapter
    implements GameStateController {

    constructor(
        private readonly machine: PolicyStateMachine
    ) {}

    public get allowsWorldUpdate(): boolean {

        return this.machine.currentState
            ?.allowsWorldUpdate ?? false;
    }

    public get allowsCombatUpdate(): boolean {

        return this.machine.currentState
            ?.allowsCombatUpdate ?? false;
    }

    public update(deltaTime: number): void {

        this.machine.update(deltaTime);
    }

    public render(
        context: CanvasRenderingContext2D
    ): void {

        this.machine.render(context);
    }
}