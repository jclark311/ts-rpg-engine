import { Registry } from "../Core/Registry";
import { CharacterClass} from "./CharacterClass";
import type { ClassType } from "./CharacterTypes";

export class CharacterClassRegistry
    extends Registry<ClassType, CharacterClass> {}

// const raceRegistry = new RaceRegistry()

//     .register(RaceType.HUMAN, humanRace)

//     .register(RaceType.ELF, elfRace)

//     .register(RaceType.GOBLIN, goblinRace)

//     .register(RaceType.ORC, orcRace);


// const classRegistry = new CharacterClassRegistry()

//     .register(ClassType.WARRIOR, warriorClass)

//     .register(ClassType.MAGE, mageClass);