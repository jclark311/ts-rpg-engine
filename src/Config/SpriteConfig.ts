export type { Direction } from "../Core/Types";

// Retain SpriteFrame, SpriteAnimationConfig,
// and SpriteConfig interfaces.

// export type Direction =
//     | "up"
//     | "down"
//     | "left"
//     | "right";

export type AnimationState =
    | "idle"
    | "walk"
    | "run"
    | "attack"
    | "cast"
    | "hurt"
    | "death";

export interface SpriteFrame {
    readonly column: number;
    readonly row: number;
    readonly duration?: number;
}

export interface SpriteAnimationConfig {
    readonly frames: readonly SpriteFrame[];
    readonly frameDuration: number;
    readonly loop: boolean;
}

export interface SpriteConfig {
    readonly id: string;
    readonly src: string;

    readonly frameWidth: number;
    readonly frameHeight: number;

    readonly margin?: number;
    readonly spacing?: number;

    readonly scale?: number;
    readonly offsetX?: number;
    readonly offsetY?: number;

    readonly defaultAnimation: string;

    readonly animations: Readonly<
        Record<string, SpriteAnimationConfig>
    >;
}