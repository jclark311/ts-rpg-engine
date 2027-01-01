// import { TileLayerConfig } from "./TileLayerConfig";

// export class TileLayerBuilder {

//     private readonly data: number[];

//     constructor(
//         readonly width: number,
//         readonly height: number,
//         fill: number = 0
//     ) {

//         if (
//             !Number.isInteger(width) ||
//             !Number.isInteger(height) ||
//             width <= 0 ||
//             height <= 0
//         ) {
//             throw new Error("Invalid layer dimensions");
//         }

//         this.data = new Array<number>(
//             width * height
//         ).fill(fill);
//     }

//     set(
//         x: number,
//         y: number,
//         tileId: number
//     ): this {

//         if (
//             !Number.isInteger(x) ||
//             !Number.isInteger(y) ||
//             x < 0 ||
//             y < 0 ||
//             x >= this.width ||
//             y >= this.height
//         ) {
//             throw new Error(
//                 `Invalid tile position (${x}, ${y})`
//             );
//         }

//         this.data[y * this.width + x] = tileId;

//         return this;
//     }

//     fill(tileId: number): this {

//         this.data.fill(tileId);

//         return this;
//     }

//     rectangle(
//         x: number,
//         y: number,
//         width: number,
//         height: number,
//         tileId: number
//     ): this {

//         for (let row = y; row < y + height; row++) {

//             for (
//                 let column = x;
//                 column < x + width;
//                 column++
//             ) {

//                 this.set(column, row, tileId);
//             }
//         }

//         return this;
//     }

//     horizontalLine(
//         x: number,
//         y: number,
//         length: number,
//         tileId: number
//     ): this {

//         return this.rectangle(
//             x,
//             y,
//             length,
//             1,
//             tileId
//         );
//     }

//     verticalLine(
//         x: number,
//         y: number,
//         length: number,
//         tileId: number
//     ): this {

//         return this.rectangle(
//             x,
//             y,
//             1,
//             length,
//             tileId
//         );
//     }

//     border(tileId: number): this {

//         this.horizontalLine(
//             0, 0, this.width, tileId
//         );

//         this.horizontalLine(
//             0,
//             this.height - 1,
//             this.width,
//             tileId
//         );

//         this.verticalLine(
//             0, 0, this.height, tileId
//         );

//         this.verticalLine(
//             this.width - 1,
//             0,
//             this.height,
//             tileId
//         );

//         return this;
//     }

//     build(
//         id: string,
//         type: TileLayerConfig["type"],
//         visible: boolean = true
//     ): TileLayerConfig {

//         return {
//             id,
//             type,
//             visible,
//             data: [...this.data]
//         };
//     }
// }