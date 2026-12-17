import { ClassType, AdvancedClassType, StatType } from "../utils/Types";
import { Ability } from "../Abilities/Ability";

export class CharacterClass {
    constructor(
        public type: ClassType,
        public baseStats: Partial<Record<StatType, number>>,
        public abilities: Ability[],
        public evolvesTo: AdvancedClassType[]
    ) {}
}
