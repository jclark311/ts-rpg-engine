import type {
    Point,
    Direction
} from "../../Core/Types";

export class TileMovement {
    private origin: Point;
    private destination: Point;

    private progress = 1;
    private _direction: Direction = "down";
    private _duration: number;

    public constructor(
        position: Point = { x: 0, y: 0 },
        duration = 0.15
    ) {
        this.validatePosition(position);
        this.validateDuration(duration);

        this.origin = { ...position };
        this.destination = { ...position };
        this._duration = duration;
    }

    /**
     * The logical tile occupied or reserved
     * by the character.
     */
    public get position(): Point {
        return { ...this.destination };
    }

    /**
     * The tile from which movement began.
     */
    public get previousPosition(): Point {
        return { ...this.origin };
    }

    /**
     * Interpolated position used for rendering.
     */
    public get visualPosition(): Point {
        return {
            x: this.origin.x +
                (this.destination.x - this.origin.x) *
                this.progress,

            y: this.origin.y +
                (this.destination.y - this.origin.y) *
                this.progress
        };
    }

    public get isMoving(): boolean {
        return this.progress < 1;
    }

    public get facing(): Direction {
        return this._direction;
    }

    public get movementProgress(): number {
        return this.progress;
    }

    public get duration(): number {
        return this._duration;
    }

    public set duration(value: number) {
        this.validateDuration(value);
        this._duration = value;
    }

    public face(direction: Direction): void {
        if (!this.isMoving) {
            this._direction = direction;
        }
    }

    public moveTo(position: Point): boolean {
        if (this.isMoving) {
            return false;
        }

        this.validatePosition(position);

        const dx = position.x - this.destination.x;
        const dy = position.y - this.destination.y;

        // Only allow movement to an adjacent tile.
        // Diagonal movement is not supported.
        if (Math.abs(dx) + Math.abs(dy) !== 1) {
            return false;
        }

        this.origin = { ...this.destination };
        this.destination = { ...position };

        this._direction = this.resolveDirection(dx, dy);

        this.progress = 0;

        return true;
    }

    public update(dt: number): void {
        if (
            !this.isMoving ||
            !Number.isFinite(dt) ||
            dt <= 0
        ) {
            return;
        }

        this.progress = Math.min(
            1,
            this.progress + dt / this._duration
        );

        if (!this.isMoving) {
            this.origin = { ...this.destination };
        }
    }

    public teleport(position: Point): void {
        this.validatePosition(position);

        this.origin = { ...position };
        this.destination = { ...position };

        this.progress = 1;
    }

    public finishMovement(): void {
        this.origin = { ...this.destination };
        this.progress = 1;
    }

    private resolveDirection(
        dx: number,
        dy: number
    ): Direction {
        if (dx > 0) {
            return "right";
        }

        if (dx < 0) {
            return "left";
        }

        if (dy > 0) {
            return "down";
        }

        return "up";
    }

    private validatePosition(position: Point): void {
        if (
            !Number.isInteger(position.x) ||
            !Number.isInteger(position.y)
        ) {
            throw new Error(
                "Tile coordinates must be integers"
            );
        }
    }

    private validateDuration(duration: number): void {
        if (
            !Number.isFinite(duration) ||
            duration <= 0
        ) {
            throw new Error(
                "Movement duration must be greater than zero"
            );
        }
    }
}