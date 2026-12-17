import { RaceType, StatType } from "../utils/Types";
import { Stats } from "../Stats/Stats";

export class Race {
    constructor(
        public type: RaceType,
        public statBonuses: Partial<Record<StatType, number>>
    ) {}

    apply(stats: Stats) {
        Object.entries(this.statBonuses).forEach(([stat, value]) => {
            stats.modify(stat as StatType, value!);
        });
    }
}