import type {
    SpriteConfig,
    AnimationState
} from "../Config/SpriteConfig";

import { SpriteAnimator } from "./SpriteAnimator";
import type { Direction } from "../Core/Types";

export class Sprite {
    private readonly animator: SpriteAnimator;

    private direction: Direction = "down";
    private state: AnimationState = "idle";

    public constructor(
        private readonly image: HTMLImageElement,
        private readonly config: SpriteConfig
    ) {
        this.animator = new SpriteAnimator(
            config.animations,
            config.defaultAnimation
        );
    }

    public get width(): number {
        return this.config.frameWidth *
            (this.config.scale ?? 1);
    }

    public get height(): number {
        return this.config.frameHeight *
            (this.config.scale ?? 1);
    }

    public get facing(): Direction {
        return this.direction;
    }

    public get animationName(): string {
        return this.animator.animationName;
    }

    public get isAnimationFinished(): boolean {
        return this.animator.isFinished;
    }

    public setDirection(direction: Direction): void {
        this.direction = direction;
        this.refreshAnimation();
    }

    public setState(state: AnimationState): void {
        this.state = state;
        this.refreshAnimation();
    }

    public setMovement(
        moving: boolean,
        direction: Direction = this.direction
    ): void {
        this.direction = direction;
        this.state = moving ? "walk" : "idle";

        this.refreshAnimation();
    }

    public play(
        animation: string,
        restart = false
    ): void {
        this.animator.play(animation, restart);
    }

    public hasAnimation(animation: string): boolean {
        return this.animator.hasAnimation(animation);
    }

    public update(deltaTime: number): void {
        this.animator.update(deltaTime);
    }

    public render(
        context: CanvasRenderingContext2D,
        x: number,
        y: number,
        tileSize: number
    ): void {
        const frame = this.animator.currentFrame;

        const {
            frameWidth,
            frameHeight,
            margin = 0,
            spacing = 0,
            offsetX = 0,
            offsetY = 0
        } = this.config;

        const sourceX =
            margin + frame.column * (frameWidth + spacing);

        const sourceY =
            margin + frame.row * (frameHeight + spacing);

        // Center horizontally and align feet
        // with the bottom of the tile.
        const destinationX =
            x + (tileSize - this.width) / 2 + offsetX;

        const destinationY =
            y + tileSize - this.height + offsetY;

        context.drawImage(
            this.image,

            sourceX,
            sourceY,
            frameWidth,
            frameHeight,

            Math.round(destinationX),
            Math.round(destinationY),
            this.width,
            this.height
        );
    }

    private refreshAnimation(): void {
        const directional =
            `${this.state}.${this.direction}`;

        const candidates = [
            directional,
            this.state,
            `idle.${this.direction}`,
            this.config.defaultAnimation
        ];

        for (const name of candidates) {
            if (this.animator.hasAnimation(name)) {
                this.animator.play(name);
                return;
            }
        }
    }
}


