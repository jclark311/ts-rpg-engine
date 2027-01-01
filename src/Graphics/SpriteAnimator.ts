import type {
    SpriteAnimationConfig,
    SpriteFrame
} from "../Config/SpriteConfig";

export class SpriteAnimator {
    private currentAnimation: string;

    private frameIndex = 0;
    private elapsedTime = 0;
    private finished = false;

    public constructor(
        private readonly animations: Readonly<
            Record<string, SpriteAnimationConfig>
        >,
        defaultAnimation: string
    ) {
        for (const [name, animation] of Object.entries(
            animations
        )) {
            this.validate(name, animation);
        }

        if (!this.hasAnimation(defaultAnimation)) {
            throw new Error(
                `Unknown default animation: ${defaultAnimation}`
            );
        }

        this.currentAnimation = defaultAnimation;
    }

    public get animationName(): string {
        return this.currentAnimation;
    }

    public get animation(): SpriteAnimationConfig {
        return this.animations[this.currentAnimation];
    }

    public get currentFrame(): SpriteFrame {
        return this.animation.frames[this.frameIndex];
    }

    public get isFinished(): boolean {
        return this.finished;
    }

    public hasAnimation(name: string): boolean {
        return Object.prototype.hasOwnProperty.call(
            this.animations,
            name
        );
    }

    public play(
        name: string,
        restart = false
    ): void {
        if (!this.hasAnimation(name)) {
            throw new Error(`Unknown animation: ${name}`);
        }

        if (
            this.currentAnimation === name &&
            !restart
        ) {
            return;
        }

        this.currentAnimation = name;
        this.reset();
    }

    public reset(): void {
        this.frameIndex = 0;
        this.elapsedTime = 0;
        this.finished = false;
    }

    public update(deltaTime: number): void {
        if (
            this.finished ||
            !Number.isFinite(deltaTime) ||
            deltaTime <= 0
        ) {
            return;
        }

        this.elapsedTime += deltaTime;

        while (!this.finished) {
            const duration =
                this.currentFrame.duration ??
                this.animation.frameDuration;

            if (this.elapsedTime < duration) {
                break;
            }

            this.elapsedTime -= duration;
            this.advanceFrame();
        }
    }

    private advanceFrame(): void {
        const nextFrame = this.frameIndex + 1;

        if (nextFrame < this.animation.frames.length) {
            this.frameIndex = nextFrame;
            return;
        }

        if (this.animation.loop) {
            this.frameIndex = 0;
            return;
        }

        this.finished = true;
        this.elapsedTime = 0;
    }

    private validate(
        name: string,
        animation: SpriteAnimationConfig
    ): void {
        if (animation.frames.length === 0) {
            throw new Error(
                `Animation "${name}" has no frames`
            );
        }

        for (const frame of animation.frames) {
            const duration =
                frame.duration ?? animation.frameDuration;

            if (!Number.isFinite(duration) || duration <= 0) {
                throw new Error(
                    `Invalid frame duration in "${name}"`
                );
            }
        }
    }
}