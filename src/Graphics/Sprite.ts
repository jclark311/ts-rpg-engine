import type { Point, Direction } from "../Core/Types";

export class Sprite {
    readonly position: Point;
    private destination: Point;
    private elapsed = 0;
    direction: Direction = "down";

    constructor(
        private image: HTMLImageElement,
        start: Point,
        private frameWidth = 16,
        private frameHeight = 16,
        private frames = 3,
        private speed = 5,
    ) {
        this.position = { ...start };
        this.destination = { ...start };
    }
    get moving() {
        return (
            this.position.x !== this.destination.x ||
            this.position.y !== this.destination.y
        );
    }

    moveTo(p: Point) {
        if (this.moving) return false;

        const dx = p.x - this.position.x,
        dy = p.y - this.position.y;

        this.direction = dx > 0 ? "right" : dx < 0 ? "left" : dy < 0 ? "up" : "down";

        this.destination = { ...p };
        this.elapsed = 0;
        return true;
    }

    update(dt: number) {
        if (!this.moving) {
            this.elapsed = 0;
            return;
        }

        this.elapsed += dt;
        for (const axis of ["x", "y"] as const) {
            const d = this.destination[axis] - this.position[axis];
            this.position[axis] +=
                Math.sign(d) * Math.min(Math.abs(d), dt * this.speed);
        }
    }
    
    render(ctx: CanvasRenderingContext2D, w: number, h: number) {
        const row = ["down", "left", "right", "up"].indexOf(this.direction);
        const frame = this.moving ? Math.floor(this.elapsed * 10) % this.frames : 0;

        ctx.drawImage(
            this.image,
            frame * this.frameWidth,
            row * this.frameHeight,
            this.frameWidth,
            this.frameHeight,
            this.position.x * w,
            this.position.y * h,
            w,
            h,
        );
    }
}
