import { StatType, EquipmentSlot } from "../utils/Types";
import { Item } from "./Item";

export class Equipment extends Item {
    constructor(
        name: string,
        public slot: EquipmentSlot,
        bonuses: Partial<Record<StatType, number>>
    ) {
        super(name, bonuses);
    }
}

