import { ClassType, AdvancedClassType, StatType } from "../Character/CharacterTypes";
import { CharacterClass } from "../Character/CharacterClass";

export const mageClass = new CharacterClass(
    ClassType.MAGE,
    { [StatType.INT]: 10, [StatType.VIT]: 5 },
    [],
    [AdvancedClassType.ARCHMAGE]
);

export const warriorClass = new CharacterClass(
    ClassType.WARRIOR,
    { [StatType.STR]: 12, [StatType.VIT]: 5 },
    [],
    [AdvancedClassType.KNIGHT]
)

// const hero = new Character("Aeris", elfRace, mageClass);