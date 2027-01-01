import type { Vector2 } from "../Graphics/SpriteTypes";

export class KeyboardInput {

    private readonly keys = new Set<string>();
    private readonly pressed = new Set<string>();

    private readonly keyDown = (
        event: KeyboardEvent
    ): void => {
        if ([
            "ArrowUp",
            "ArrowDown",
            "ArrowLeft",
            "ArrowRight",
            "Space"
        ].includes(event.code)) {
            event.preventDefault();
        }

        if (!this.keys.has(event.code)) {
            this.pressed.add(event.code);
        }

        this.keys.add(event.code);
    };

    private readonly keyUp = (
        event: KeyboardEvent
    ): void => {
        this.keys.delete(event.code);
    };

    private readonly blur = (): void => {
        this.keys.clear();
        this.pressed.clear();
    };

    constructor() {
        window.addEventListener(
            "keydown",
            this.keyDown
        );

        window.addEventListener(
            "keyup",
            this.keyUp
        );

        window.addEventListener(
            "blur",
            this.blur
        );
    }

    isDown(key: string): boolean {
        return this.keys.has(key);
    }

    wasPressed(key: string): boolean {
        return this.pressed.has(key);
    }

    getDirection(): Vector2 | null {
        if (
            this.isDown("ArrowUp") ||
            this.isDown("KeyW")
        ) {
            return { x: 0, y: -1 };
        }

        if (
            this.isDown("ArrowDown") ||
            this.isDown("KeyS")
        ) {
            return { x: 0, y: 1 };
        }

        if (
            this.isDown("ArrowLeft") ||
            this.isDown("KeyA")
        ) {
            return { x: -1, y: 0 };
        }

        if (
            this.isDown("ArrowRight") ||
            this.isDown("KeyD")
        ) {
            return { x: 1, y: 0 };
        }

        return null;
    }

    endFrame(): void {
        this.pressed.clear();
    }

    dispose(): void {
        window.removeEventListener(
            "keydown",
            this.keyDown
        );

        window.removeEventListener(
            "keyup",
            this.keyUp
        );

        window.removeEventListener(
            "blur",
            this.blur
        );
    }
}