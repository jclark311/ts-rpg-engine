import type { Vector2 } from "../Graphics/SpriteTypes";

export interface Combatant {
    readonly id: string;
    readonly name: string;
    readonly teamId: string;

    readonly hp: number;
    readonly maxHp: number;

    readonly position: Vector2;
    readonly isAlive: boolean;

    getStat(name: string): number;

    takeDamage(amount: number): void;

    heal(amount: number): void;
}