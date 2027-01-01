import type {
    TileDefinition,
    TileSource,
    TileAnimationFrame
} from "./TileDefinition";

export class Tile {

    private readonly animationDuration: number;

    public constructor(
        public readonly definition: TileDefinition
    ) {

        this.animationDuration =
            definition.animation.reduce(
                (total, frame) => total + frame.duration,
                0
            );
    }

    public get id(): number {
        return this.definition.gid;
    }

    public get gid(): number {
        return this.definition.gid;
    }

    public get localId(): number {
        return this.definition.localId;
    }

    public get tileset(): string {
        return this.definition.tileset;
    }

    public get source(): TileSource {
        return this.definition.source;
    }

    public get walkable(): boolean {
        return this.definition.walkable;
    }

    public get movementCost(): number {
        return this.definition.movementCost;
    }

    public get terrain(): string {
        return this.definition.terrain;
    }

    public get damage(): number {
        return this.definition.damage;
    }

    public get blocksSight(): boolean {
        return this.definition.blocksSight;
    }

    public get properties():
        Readonly<Record<string, unknown>> {

        return this.definition.properties;
    }

    public get animation():
        readonly TileAnimationFrame[] {

        return this.definition.animation;
    }

    public get isAnimated(): boolean {

        return this.animation.length > 0 &&
            this.animationDuration > 0;
    }

    public getAnimationGid(
        elapsedMs: number
    ): number {

        if (
            !this.isAnimated ||
            !Number.isFinite(elapsedMs)
        ) {
            return this.id;
        }

        let time =
            Math.max(0, elapsedMs) %
            this.animationDuration;

        for (const frame of this.animation) {

            if (time < frame.duration) {
                return frame.gid;
            }

            time -= frame.duration;
        }

        return this.id;
    }

    public getProperty<T>(
        name: string,
        fallback: T
    ): T {

        const value = this.properties[name];

        return value === undefined
            ? fallback
            : value as T;
    }
}


// export interface TileAnimationFrame {
//     gid: number;
//     duration: number;
// }

// export interface TileSource {
//     image: HTMLImageElement;
//     x: number;
//     y: number;
//     width: number;
//     height: number;
// }

// export interface TileDefinition {
//     gid: number;
//     localId: number;
//     tileset: string;
//     source: TileSource;
//     walkable: boolean;
//     movementCost: number;
//     terrain: string;
//     damage: number;
//     blocksSight: boolean;
//     animation: readonly TileAnimationFrame[];
//     properties: Readonly<Record<string, unknown>>;
// }

// export class Tile {

//     constructor(
//         public readonly definition: TileDefinition
//     ) {}

//     public get id(): number {
//         return this.definition.gid;
//     }

//     public get walkable(): boolean {
//         return this.definition.walkable;
//     }

//     public get movementCost(): number {
//         return this.definition.movementCost;
//     }

//     public get source(): TileSource {
//         return this.definition.source;
//     }

//     public get animated(): boolean {
//         return this.definition.animation.length > 0;
//     }

//     public getAnimationGid(elapsedMs: number): number {
//         const frames = this.definition.animation;

//         if (frames.length === 0) {
//             return this.id;
//         }

//         const duration = frames.reduce(
//             (total, frame) => total + frame.duration,
//             0
//         );

//         if (duration <= 0) {
//             return this.id;
//         }

//         let time = elapsedMs % duration;

//         for (const frame of frames) {
//             if (time < frame.duration) {
//                 return frame.gid;
//             }

//             time -= frame.duration;
//         }

//         return this.id;
//     }
// }