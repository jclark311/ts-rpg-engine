import type {
    ActionInput,
    InputAction
} from "./InputManager";

export type Direction =
    | "up"
    | "down"
    | "left"
    | "right";

export interface MovementCommand {

    readonly direction: Direction;

    readonly dx: number;

    readonly dy: number;
}

interface MovementBinding extends MovementCommand {

    readonly action: InputAction;
}

const MOVEMENT_BINDINGS: readonly MovementBinding[] = [
    {
        action: "moveUp",
        direction: "up",
        dx: 0,
        dy: -1
    },
    {
        action: "moveDown",
        direction: "down",
        dx: 0,
        dy: 1
    },
    {
        action: "moveLeft",
        direction: "left",
        dx: -1,
        dy: 0
    },
    {
        action: "moveRight",
        direction: "right",
        dx: 1,
        dy: 0
    }
];

export class PlayerMovementController {

    private cooldown = 0;

    private enabled = true;

    private activeBinding?: MovementBinding;

    public constructor(
        private readonly input: ActionInput,

        private readonly move:
            (command: MovementCommand) => boolean,

        private readonly movementInterval = 0.15
    ) {}

    // --------------------------------------------------
    // Update
    // --------------------------------------------------

    public update(deltaTime: number): void {

        if (!this.enabled) {
            return;
        }

        this.cooldown = Math.max(
            0,
            this.cooldown - deltaTime
        );

        const binding = this.resolveMovement();

        if (!binding) {

            this.cooldown = 0;

            return;
        }

        if (this.cooldown > 0) {
            return;
        }

        const moved = this.move(binding);

        if (moved) {

            this.cooldown = this.movementInterval;
        }
    }

    // --------------------------------------------------
    // Direction resolution
    // --------------------------------------------------

    private resolveMovement():
        MovementBinding | undefined {

        // Prefer a newly pressed direction.
        const pressed = MOVEMENT_BINDINGS.find(
            binding =>
                this.input.wasPressed(binding.action)
        );

        if (pressed) {

            this.activeBinding = pressed;

            return pressed;
        }

        // Continue moving in the current direction.
        if (
            this.activeBinding &&
            this.input.isDown(
                this.activeBinding.action
            )
        ) {
            return this.activeBinding;
        }

        // Fall back to another held direction.
        this.activeBinding = MOVEMENT_BINDINGS.find(
            binding =>
                this.input.isDown(binding.action)
        );

        return this.activeBinding;
    }

    // --------------------------------------------------
    // Lifecycle
    // --------------------------------------------------

    public setEnabled(enabled: boolean): void {

        this.enabled = enabled;

        this.reset();
    }

    public reset(): void {

        this.cooldown = 0;

        this.activeBinding = undefined;
    }
}