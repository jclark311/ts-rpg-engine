import type { DamageSpellConfig } from "./SpellConfig";
import type { AoESpellConfig } from "./SpellConfig";
import type { ComboSpellConfig } from "./SpellConfig";
import type { DoTSpellConfig } from "./SpellConfig";
import type { CompositeSpellConfig } from "./SpellConfig";

export interface SpellConfigMap {
    damage: DamageSpellConfig;
    aoe: AoESpellConfig;
    combo: ComboSpellConfig;
    dot: DoTSpellConfig;
    composite: CompositeSpellConfig;
}

export type SpellType = keyof SpellConfigMap;

export type SpellConfig = SpellConfigMap[SpellType];

export type ConfigFor<T extends SpellType> =
    SpellConfigMap[T];