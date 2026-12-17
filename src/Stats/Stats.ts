import { StatType } from "../utils/Types";

export class Stats {
    private base: Map<StatType, number> = new Map();
    private modifiers: Map<StatType, number> = new Map();

    constructor(initial: Partial<Record<StatType, number>>) {
        Object.values(StatType).forEach(stat => {
            this.base.set(stat, initial[stat] || 0);
            this.modifiers.set(stat, 0);
        });
    }

    get(stat: StatType): number {
        return (this.base.get(stat) || 0) + (this.modifiers.get(stat) || 0);
    }

    modify(stat: StatType, value: number) {
        this.modifiers.set(stat, (this.modifiers.get(stat) || 0) + value);
    }

    setBase(stat: StatType, value: number) {
        this.base.set(stat, value);
    }
}