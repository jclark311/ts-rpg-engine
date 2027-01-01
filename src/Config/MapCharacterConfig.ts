import { RaceType, ClassType } from "../Character/CharacterTypes";
import { Faction } from "../Character/Character";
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
    readonly spriteId: string;
    readonly level?: number;
    readonly spells?: readonly string[];
    readonly direction?: CharacterDirection;
}

/**
 * Configuration for a specific character instance.
 */
export interface MapCharacterConfig extends CharacterDefinition {
    /** Reusable definition ID, if created from a map spawn. */
    readonly characterId?: string;
    position: Vector2;
    direction: CharacterDirection;
}
