import { CharacterClass } from "./CharacterClass";
import { Ability } from "../Abilities/Ability";
import { AdvancedClassType, StatType } from "../utils/Types";

export class AdvancedClass extends CharacterClass {
    constructor(
        type: AdvancedClassType,
        baseStats: Partial<Record<StatType, number>>,
        abilities: Ability[]
    ) {
        super(type as any, baseStats, abilities, []);
    }
}