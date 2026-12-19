import { Character } from "../../Character/Character";
import type { DoTStackingPolicy } from "./DoTDamageEffect";

export interface ActiveStatusEffect {
    readonly id: string;
    readonly source: Character;

    readonly stacking: DoTStackingPolicy;
    readonly maxStacks: number;

    readonly expired: boolean;

    update(deltaTime: number): void;

    refresh(): void;

    remove(): void;
}