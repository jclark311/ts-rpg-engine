import type { SpellContext } from "../SpellContext";

export interface SpellEffect {
    apply(context: SpellContext): void;
}