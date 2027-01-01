import { Character } from "./Character";
import type { CharacterWorldAdapter } from "../Data/GameDependencies";
import type { Vector2 } from "../Graphics/SpriteTypes";
import { Tilemap } from "../World/Tilemap/Tilemap";

export class RPGCharacterWorldAdapter
    implements CharacterWorldAdapter {

    // --------------------------------------------------
    // Identity
    // --------------------------------------------------

    public getId(
        character: Character
    ): string {

        return character.id;
    }

    // --------------------------------------------------
    // Logical tile position
    // --------------------------------------------------

    public getTilePosition(
        character: Character
    ): Vector2 {

        return character.position;
    }

    // --------------------------------------------------
    // Visual world position
    // --------------------------------------------------

    public getWorldPosition(
        character: Character,
        map: Tilemap
    ): Vector2 {

        const position =
            character.visualPosition;

        return {

            x: position.x * map.tileWidth,

            y: position.y * map.tileHeight
        };
    }

    // --------------------------------------------------
    // Immediate positioning
    // --------------------------------------------------

    public setTilePosition(
        character: Character,
        position: Vector2
    ): void {

        character.setTilePosition(position);
    }

    // --------------------------------------------------
    // Animated movement
    // --------------------------------------------------

    public moveTo(
        character: Character,
        position: Vector2
    ): boolean {

        return character.moveTo(position);
    }

    // --------------------------------------------------
    // Update
    // --------------------------------------------------

    public update(
        character: Character,
        deltaTime: number
    ): void {

        character.update(deltaTime);
    }
}


// import { Character } from "./Character";
// import type { Vector2 } from "../Graphics/SpriteTypes";
// import type { CharacterWorldAdapter } from "../Data/GameDependencies";
// // import {
// //     CharacterWorldAdapter
// // } from "../Core/GameDependencies";

// import {
//     Tilemap
// } from "../World/Tilemap/Tilemap";

// export class RPGCharacterWorldAdapter
//     implements CharacterWorldAdapter {

//     public getId(character: Character): string {
//         return character.id;
//     }

//     public getTilePosition(
//         character: Character
//     ): Vector2 {
//         return {
//             x: character.position.x,
//             y: character.position.y
//         };
//     }

//     public getWorldPosition(
//         character: Character,
//         map: Tilemap
//     ): Vector2 {
//         const position = this.getTilePosition(
//             character
//         );

//         return {
//             x:
//                 position.x * map.tileWidth +
//                 map.tileWidth / 2,
//             y:
//                 position.y * map.tileHeight +
//                 map.tileHeight / 2
//         };
//     }

//     public setTilePosition(
//         character: Character,
//         position: Vector2
//     ): void {
//         character.position.x = position.x;
//         character.position.y = position.y;
//     }

//     public update(
//         character: Character,
//         deltaTime: number
//     ): void {
//         character.update(deltaTime);
//     }
// }