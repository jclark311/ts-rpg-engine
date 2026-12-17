import { Equipment } from "./Equipment";
import { EquipmentSlot, StatType } from "../utils/Types";
import { Stats } from "../Stats/Stats";


export class EquipmentManager {
    private equipped: Map<EquipmentSlot, Equipment | null> = new Map();

    constructor() {
        Object.values(EquipmentSlot).forEach(slot => {
            this.equipped.set(slot, null);
        });
    }

    equip(item: Equipment, stats: Stats) {
        const current = this.equipped.get(item.slot);
        
        if (current) {
            this.unequip(item.slot, stats);
        }

        this.equipped.set(item.slot, item);

        Object.entries(item.statBonuses).forEach(([stat, value]) => {
            stats.modify(stat as StatType, value!);
        });
    }

    unequip(slot: EquipmentSlot, stats: Stats) {
        const item = this.equipped.get(slot);
        if (!item) return;

        Object.entries(item.statBonuses).forEach(([stat, value]) => {
            stats.modify(stat as StatType, -value!);
        });

        this.equipped.set(slot, null);
    }
}