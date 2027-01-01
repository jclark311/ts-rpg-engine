import type { Race } from "./Race";
import type { CharacterClass } from "./CharacterClass";
import type { Faction } from "./Character";
import type { CharacterDirection } from "./MapCharacterConfig";
import type { Vector2 } from "../Graphics/SpriteTypes";

export interface CharacterCreationRequest {
    readonly id: string;
    readonly name: string;
    readonly race: Race;
    readonly characterClass: CharacterClass;
    readonly faction: Faction;
    readonly position: Vector2;
    readonly spriteId: string;
    readonly level: number;
    readonly direction: CharacterDirection;
    readonly spells: readonly string[];
}


// import type { Race } from "./Race";
// import type { CharacterClass } from "./CharacterClass";
// import { Faction } from "./Character";
// import type {
//     CharacterDirection
// } from "./MapCharacterConfig";
// import type { Vector2 } from "../Graphics/SpriteTypes";


// export interface CharacterCreationRequest {
//     readonly id: string;
//     readonly name: string;
//     readonly race: Race;
//     readonly characterClass: CharacterClass;
//     readonly faction: Faction;
//     readonly position: Vector2;
//     readonly direction: CharacterDirection;
//     readonly level: number;
//     readonly spells: readonly string[];
// }