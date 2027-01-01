
import type { SpellConfig } from "../Magic/SpellConfig";

export const SpellList: SpellConfig[] = [
    // ==========================================
    // Direct Damage Spells
    // ==========================================
    {
        id: "fireball",
        name: "fireball",
        type: "damage",
        description: "Launches a ball of fire at an enemy.",
        manaCost: 5,
        cooldown: 3,
        power: 25,
        element: "fire"
    },
    {
        id: "iceShard",
        name: "iceShards",
        type: "damage",
        description: "Launches a sharp shard of ice.",
        manaCost: 4,
        cooldown: 2,
        power: 20,
        element: "ice"
    },
    {
        id: "lightningBolt",
        name: "lightningBolt",
        type: "damage",
        description: "Strikes an enemy with lightning.",
        manaCost: 8,
        cooldown: 5,
        power: 40,
        element: "lightning"
    },
    {
        id: "arcaneBlast",
        name: "arcaneBlast",
        type: "damage",
        description: "Releases a burst of magical energy.",
        manaCost: 10,
        cooldown: 6,
        power: 45,
        element: "arcane"
    },

    // ==========================================
    // Area of Effect Spells
    // ==========================================
    {
        id: "meteor",
        name: "meteor",
        type: "aoe",
        description: "A flurry of meteors.",
        manaCost: 5,
        cooldown: 20,
        power: 50,
        element: "fire",
        radius: 5,
        center: "target",
        friendlyFire: true,
        falloff: true
    },
    {
        id: "firestorm",
        name: "firestorm",
        type: "aoe",
        description: "Engulfs an area in flames.",
        manaCost: 20,
        cooldown: 12,
        power: 35,
        element: "fire",
        radius: 3,
        center: "target",
        friendlyFire: false,
        falloff: true
    },
    {
        id: "frostNova",
        name: "frostNova",
        type: "aoe",
        description: "Releases freezing energy around the caster.",
        manaCost: 12,
        cooldown: 8,
        power: 25,
        element: "ice",
        radius: 2,
        center: "caster",
        friendlyFire: false,
        falloff: false
    },
    {
        id: "thunderstorm",
        name: "thunderstorm",
        type: "aoe",
        description: "Strikes nearby enemies with lightning.",
        manaCost: 25,
        cooldown: 15,
        power: 45,
        element: "lightning",
        radius: 4,
        center: "target",
        friendlyFire: false,
        falloff: true
    }
];

export default SpellList;
