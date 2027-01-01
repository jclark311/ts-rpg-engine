export type Direction =
    | "up"
    | "down"
    | "left"
    | "right";

export interface MovementVector {
    readonly x: number;
    readonly y: number;
}

export const DirectionVectors: Readonly<
    Record<Direction, MovementVector>
> = {
    up: {
        x: 0,
        y: -1
    },

    down: {
        x: 0,
        y: 1
    },

    left: {
        x: -1,
        y: 0
    },

    right: {
        x: 1,
        y: 0
    }
};