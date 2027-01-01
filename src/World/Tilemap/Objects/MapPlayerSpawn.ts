import type { Vector2 } from "../../../Graphics/SpriteTypes";
import type { SpawnDirection } from "./MapCharacterSpawn";

export interface MapPlayerSpawn {
    readonly id: string;
    readonly position: Vector2;
    readonly direction: SpawnDirection;
}


// import type {
//     SpawnDirection
// } from "./MapCharacterSpawn";

// export interface MapPlayerSpawn {
//     readonly id: string;

//     readonly x: number;
//     readonly y: number;

//     readonly direction: SpawnDirection;
// }