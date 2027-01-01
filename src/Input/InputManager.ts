// import { InputAction } from "./InputAction";

// import {
//     DefaultInputBindings,
//     type InputBindings
// } from "./InputBindings";

import type { GameInput } from "../Data/GameDependencies";

export type InputAction =
    | "moveUp"
    | "moveDown"
    | "moveLeft"
    | "moveRight"
    | "confirm"
    | "cancel"
    | "menu"
    | "attack"
    | "interact";

export interface ActionInput extends GameInput {
    isDown(action: InputAction): boolean;
    wasPressed(action: InputAction): boolean;
    wasReleased(action: InputAction): boolean;
}

export class InputManager implements ActionInput {
    private readonly keys = new Set<string>();
    private readonly currentActions = new Set<InputAction>();
    private readonly previousActions = new Set<InputAction>();

    private initialized = false;

    private readonly bindings =
        new Map<InputAction, readonly string[]>([
            ["moveUp", ["ArrowUp", "KeyW"]],
            ["moveDown", ["ArrowDown", "KeyS"]],
            ["moveLeft", ["ArrowLeft", "KeyA"]],
            ["moveRight", ["ArrowRight", "KeyD"]],
            ["confirm", ["Enter", "Space"]],
            ["cancel", ["Escape", "Backspace"]],
            ["menu", ["Tab"]],
            ["attack", ["KeyF"]],
            ["interact", ["KeyE"]]
        ]);

    private readonly gamepadBindings =
        new Map<InputAction, number>([

            ["confirm", 0],

            ["cancel", 1],

            ["attack", 2],

            ["interact", 3],

            ["menu", 9],

            ["moveUp", 12],

            ["moveDown", 13],

            ["moveLeft", 14],

            ["moveRight", 15]
        ]);

    private readonly deadzone = 0.35;

    // --------------------------------------------------
    // Initialization
    // --------------------------------------------------

    public initialize(): void {
        if (this.initialized) {
            return;
        }

        window.addEventListener(
            "keydown",
            this.onKeyDown
        );

        window.addEventListener(
            "keyup",
            this.onKeyUp
        );

        window.addEventListener(
            "blur",
            this.onBlur
        );

        this.initialized = true;
    }

    // --------------------------------------------------
    // Keyboard events
    // --------------------------------------------------

    private readonly onKeyDown = (
        event: KeyboardEvent
    ): void => {

        const target = event.target;

        if (
            target instanceof HTMLElement &&
            (
                target.isContentEditable ||
                target.closest("input, textarea, select")
            )
        ) {
            return;
        }

        if (this.isBoundKey(event.code)) {

            event.preventDefault();

            this.keys.add(event.code);
        }
    };

    private readonly onKeyUp = (
        event: KeyboardEvent
    ): void => {

        this.keys.delete(event.code);
    };

    private readonly onBlur = (): void => {

        this.clear();
    };

    private isBoundKey(code: string): boolean {

        for (const keys of this.bindings.values()) {

            if (keys.includes(code)) {
                return true;
            }
        }

        return false;
    }

    // --------------------------------------------------
    // Update
    // --------------------------------------------------

    public update(_deltaTime: number): void {

        this.previousActions.clear();

        for (const action of this.currentActions) {

            this.previousActions.add(action);
        }

        this.currentActions.clear();

        this.updateKeyboard();

        this.updateGamepad();
    }

    private updateKeyboard(): void {

        for (const [action, keys] of this.bindings) {

            if (keys.some(key => this.keys.has(key))) {

                this.currentActions.add(action);
            }
        }
    }

    private updateGamepad(): void {

        const gamepads =
            navigator.getGamepads?.() ?? [];

        const gamepad = Array.from(gamepads).find(
            pad => pad?.connected
        );

        if (!gamepad) {
            return;
        }

        for (
            const [action, index]
            of this.gamepadBindings
        ) {

            if (gamepad.buttons[index]?.pressed) {

                this.currentActions.add(action);
            }
        }

        const horizontal = gamepad.axes[0] ?? 0;

        const vertical = gamepad.axes[1] ?? 0;

        if (horizontal < -this.deadzone) {

            this.currentActions.add("moveLeft");
        }

        if (horizontal > this.deadzone) {

            this.currentActions.add("moveRight");
        }

        if (vertical < -this.deadzone) {

            this.currentActions.add("moveUp");
        }

        if (vertical > this.deadzone) {

            this.currentActions.add("moveDown");
        }
    }

    // --------------------------------------------------
    // Action queries
    // --------------------------------------------------

    public isDown(action: InputAction): boolean {

        return this.currentActions.has(action);
    }

    public wasPressed(action: InputAction): boolean {

        return this.currentActions.has(action) &&
            !this.previousActions.has(action);
    }

    public wasReleased(action: InputAction): boolean {

        return !this.currentActions.has(action) &&
            this.previousActions.has(action);
    }

    // --------------------------------------------------
    // Custom bindings
    // --------------------------------------------------

    public bind(
        action: InputAction,
        keys: readonly string[]
    ): void {

        this.bindings.set(action, [...keys]);
    }

    // --------------------------------------------------
    // Lifecycle
    // --------------------------------------------------

    public clear(): void {

        this.keys.clear();

        this.currentActions.clear();

        this.previousActions.clear();
    }

    public dispose(): void {

        window.removeEventListener(
            "keydown",
            this.onKeyDown
        );

        window.removeEventListener(
            "keyup",
            this.onKeyUp
        );

        window.removeEventListener(
            "blur",
            this.onBlur
        );

        this.clear();

        this.initialized = false;
    }
}