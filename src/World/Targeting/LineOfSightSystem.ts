import type {
    Vector2
} from "../../Graphics/SpriteTypes";

import type {
    Tilemap
} from "../Tilemap/Tilemap";


export class LineOfSightSystem {

    constructor(
        private readonly map: Tilemap
    ) {}


    // ==================================================
    // Visibility
    // ==================================================

    public hasLineOfSight(
        from: Vector2,
        to: Vector2
    ): boolean {

        if (
            !this.map.contains(from) ||
            !this.map.contains(to)
        ) {
            return false;
        }

        const points = this.trace(from, to);

        // Ignore the originating tile.

        for (let i = 1; i < points.length; i++) {

            if (this.map.blocksSight(points[i])) {
                return false;
            }
        }

        return true;
    }


    // ==================================================
    // Bresenham line tracing
    // ==================================================

    public trace(
        from: Vector2,
        to: Vector2
    ): Vector2[] {

        if (
            !this.map.contains(from) ||
            !this.map.contains(to)
        ) {
            return [];
        }

        const points: Vector2[] = [];

        let x = from.x;
        let y = from.y;

        const dx = Math.abs(to.x - x);
        const dy = Math.abs(to.y - y);

        const sx = x < to.x ? 1 : -1;
        const sy = y < to.y ? 1 : -1;

        let error = dx - dy;

        while (true) {

            points.push({ x, y });

            if (x === to.x && y === to.y) {
                break;
            }

            const e2 = 2 * error;

            if (e2 > -dy) {

                error -= dy;
                x += sx;
            }

            if (e2 < dx) {

                error += dx;
                y += sy;
            }
        }

        return points;
    }
}


// import type { Vector2 } from "../../Graphics/SpriteTypes";
// import { Tilemap } from "../Tilemap/Tilemap";

// export class LineOfSightSystem {
//     constructor(private readonly map: Tilemap) {}

//     hasLineOfSight(from: Vector2, to: Vector2): boolean {
//         if (
//             !this.map.contains(from) ||
//             !this.map.contains(to)
//         ) {
//             return false;
//         }

//         const points = this.trace(from, to);

//         return points.slice(1).every(position =>
//             !this.map.blocksSight(position)
//         );
//     }

//     trace(from: Vector2, to: Vector2): Vector2[] {
//         const points: Vector2[] = [];

//         let x = from.x;
//         let y = from.y;

//         const dx = Math.abs(to.x - x);
//         const dy = Math.abs(to.y - y);

//         const sx = x < to.x ? 1 : -1;
//         const sy = y < to.y ? 1 : -1;

//         let error = dx - dy;

//         while (true) {
//             points.push({ x, y });

//             if (x === to.x && y === to.y) {
//                 break;
//             }

//             const e2 = 2 * error;

//             if (e2 > -dy) {
//                 error -= dy;
//                 x += sx;
//             }

//             if (e2 < dx) {
//                 error += dx;
//                 y += sy;
//             }
//         }

//         return points;
//     }
// }