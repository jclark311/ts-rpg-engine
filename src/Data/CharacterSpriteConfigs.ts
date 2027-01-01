import { HeroSpriteConfig, NpcSpriteConfig } from "./Sprites";

export const CharacterSpriteConfigs = [
    {
        ...HeroSpriteConfig,
        id: "player",
        src: "/images/walk_cycle.png"
    },
    {
        ...HeroSpriteConfig,
        id: "goblin",
        src: "/images/npc_tileset.png"
    },
    {
        ...NpcSpriteConfig,
        id: "villager",
        src: "/images/npc_tileset.png"
    }
];