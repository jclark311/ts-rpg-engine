import { GameContext } from "../../Core/GameContext";
import type { WorldMovementSystem } from "../../Data/GameDependencies";
import type { NavigationGrid } from "../Tilemap/Collision/NavigationGrid";
import type { ActionInput, InputAction } from "../../Input/InputManager";
import type { Direction } from "../../Core/Types";


interface MovementBinding {
    readonly action: InputAction;
    readonly direction: Direction;
    readonly dx: number;
    readonly dy: number;
}

const MOVEMENT_BINDINGS:
    readonly MovementBinding[] = [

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

export class RPGWorldMovementSystem
    implements WorldMovementSystem {

    private activeBinding?: MovementBinding;

    public constructor(
        private readonly input: ActionInput
    ) {}

    // --------------------------------------------------
    // Update
    // --------------------------------------------------

    public update(
        _deltaTime: number,
        game: GameContext,
        navigation: NavigationGrid
    ): void {

        const binding = this.resolveMovement();

        if (!binding) {
            return;
        }

        const player = game.player;

        if (!player.isAlive || player.isMoving) {
            return;
        }

        // Face the requested direction even if
        // the destination is blocked.

        player.setDirection(binding.direction);

        const position = game.dependencies.characterWorld.getTilePosition(player);

        const x = position.x + binding.dx;
        const y = position.y + binding.dy;

        // Validate map boundaries.

        if (
            x < 0 ||
            y < 0 ||
            x >= navigation.width ||
            y >= navigation.height
        ) {
            return;
        }

        // Validate terrain and occupancy.
        if (!navigation.isWalkable(x, y)) {
            return;
        }

        // Request movement to the absolute tile.
        game.tilemapSystem.moveCharacter(
            player,
            x,
            y
        );
    }

    // --------------------------------------------------
    // Direction resolution
    // --------------------------------------------------
    private resolveMovement(): MovementBinding | undefined {
        // Prefer a newly pressed direction.
        const pressed = MOVEMENT_BINDINGS.find(binding => this.input.wasPressed(binding.action));

        if (pressed) {
            this.activeBinding = pressed;

            return pressed;
        }

        // Continue in the current direction
        // while its input remains held.
        if (
            this.activeBinding &&
            this.input.isDown(
                this.activeBinding.action
            )
        ) {
            return this.activeBinding;
        }

        // Fall back to another held direction.
        this.activeBinding = MOVEMENT_BINDINGS.find(binding => this.input.isDown(binding.action));

        return this.activeBinding;
    }

    // --------------------------------------------------
    // Reset
    // --------------------------------------------------

    public reset(): void {
        this.activeBinding = undefined;
    }
}
