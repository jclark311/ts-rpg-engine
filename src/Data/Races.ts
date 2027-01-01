import { RaceType, StatType } from "../Character/CharacterTypes";
import { Race } from "../Character/Race";

export const elfRace = new Race(RaceType.ELF, {
  [StatType.DEX]: 2,
  [StatType.INT]: 3
});

export const humanRace = new Race(RaceType.HUMAN, {
  [StatType.DEX]: 2,
  [StatType.INT]: 3
});

export const goblinRace = new Race(RaceType.GOBLIN, {
  [StatType.DEX]: 2,
  [StatType.INT]: 3
});

export const orcRace = new Race(RaceType.ORC, {
  [StatType.DEX]: 2,
  [StatType.INT]: 3
});