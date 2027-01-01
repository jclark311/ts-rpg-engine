import { RaceType, ClassType } from "./CharacterTypes";
import { Faction } from "./Character";
import type { Vector2 } from "../Graphics/SpriteTypes";

export type CharacterDirection =
    | "up"
    | "down"
    | "left"
    | "right";

/**
 * Reusable character definition.
 */
export interface CharacterDefinition {
    readonly id: string;
    readonly name: string;
    readonly race: RaceType;
    readonly characterClass: ClassType;
    readonly faction: Faction;
    spriteId: string;
    readonly level?: number;
    readonly spells?: readonly string[];
    readonly direction?: CharacterDirection;
}

/**
 * Configuration for a specific character instance.
 */
export interface MapCharacterConfig extends CharacterDefinition {
    position: Vector2;
    direction: CharacterDirection;
}