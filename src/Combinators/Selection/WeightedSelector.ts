import type { WeightedEntry } from "./WeightedEntry";
import type { RandomGenerator } from "../../Random/RandomGenerator";
import { MathRandomGenerator } from "../../Random/MathRandomGenerator";

export class WeightedSelector<T> {
    constructor(
        private readonly random: RandomGenerator =
            new MathRandomGenerator()
    ) {}

    select(entries: readonly WeightedEntry<T>[]): T {
        let totalWeight = 0;

        for (const entry of entries) {
            if (
                !Number.isFinite(entry.weight) ||
                entry.weight < 0
            ) {
                throw new Error("Invalid weight");
            }

            totalWeight += entry.weight;
        }

        if (
            totalWeight <= 0 ||
            !Number.isFinite(totalWeight)
        ) {
            throw new Error("Invalid total weight");
        }

        const roll = this.random.next();

        if (!Number.isFinite(roll) || roll < 0 || roll >= 1) {
            throw new Error("Invalid random value");
        }

        let remaining = roll * totalWeight;

        for (const entry of entries) {
            if (entry.weight === 0) {
                continue;
            }

            remaining -= entry.weight;

            if (remaining < 0) {
                return entry.value;
            }
        }

        // Protect against floating-point rounding.
        for (let i = entries.length - 1; i >= 0; i--) {
            if (entries[i].weight > 0) {
                return entries[i].value;
            }
        }

        throw new Error("No selectable entry");
    }
}

// Weighted example: loot generation
// Since WeightedSelector<T> is generic, you can reuse it outside the action system.
// interface LootItem {
//     id: string;
//     name: string;
//     rarity: string;
// }

// const lootTable: WeightedEntry<LootItem>[] = [
//     {
//         value: {
//             id: "potion",
//             name: "Health Potion",
//             rarity: "common"
//         },
//         weight: 60
//     },
//     {
//         value: {
//             id: "iron-sword",
//             name: "Iron Sword",
//             rarity: "uncommon"
//         },
//         weight: 25
//     },
//     {
//         value: {
//             id: "enchanted-ring",
//             name: "Enchanted Ring",
//             rarity: "rare"
//         },
//         weight: 12
//     },
//     {
//         value: {
//             id: "dragon-sword",
//             name: "Dragon Sword",
//             rarity: "legendary"
//         },
//         weight: 3
//     }
// ];

// const lootSelector = new WeightedSelector<LootItem>();

// const loot = lootSelector.select(lootTable);

// console.log(loot.name);