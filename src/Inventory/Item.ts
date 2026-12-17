import { StatType } from "../utils/Types";

export class Item {
    constructor(
        public name: string,
        public statBonuses: Partial<Record<StatType, number>> = {}
    ) {}
}

