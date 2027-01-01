import type {
    Direction,
    SpriteConfig,
    SpriteAnimationConfig
} from "../Config/SpriteConfig";

const directions: Record<Direction, number> = {
    down: 2,
    up: 0,
    left: 3,
    right: 1
};

const animations: Record<
    string,
    SpriteAnimationConfig
> = {};

for (const [direction, row] of Object.entries(directions)) {
    animations[`idle.${direction}`] = {
        frames: [
            { column: 0, row }
        ],
        frameDuration: 0.2,
        loop: true
    };

    animations[`walk.${direction}`] = {
        frames: [0, 1, 2, 3].map(column => ({
            column,
            row
        })),
        frameDuration: 0.18,
        loop: true
    };
}

export const GoblinSpriteConfig: SpriteConfig = {
    id: "goblin",
    src: "/images/goblin.png",
    frameWidth: 32,
    frameHeight: 32,
    scale: 0.75,
    defaultAnimation: "idle.down",
    animations
};

export const HeroSpriteConfig: SpriteConfig = {
    id: "player",
    src: "/images/walk_cycle.png",
    frameWidth: 16,
    frameHeight: 24,
    scale: 1,
    margin: 0,
    spacing: 0,
    defaultAnimation: "idle.down",
    animations: {
        "idle.down": {
            frames: [
                { column: 8, row: 0 }
            ],
            frameDuration: 0.20,
            loop: true
        },
        "walk.down": {
            frames: [
                { column: 8, row: 0 },
                { column: 9, row: 0 },
                { column: 10, row: 0 },
                { column: 11, row: 0 }
            ],
            frameDuration: 0.15,
            loop: true
        },
        "idle.left": {
            frames: [
                { column: 12, row: 0 }
            ],
            frameDuration: 0.20,
            loop: true
        },
        "walk.left": {
            frames: [
                { column: 12, row: 0 },
                { column: 13, row: 0 },
                { column: 14, row: 0 },
                { column: 15, row: 0 }
            ],
            frameDuration: 0.15,
            loop: true
        },
        "idle.right": {
            frames: [
                { column: 4, row: 0 }
            ],
            frameDuration: 0.05,
            loop: true
        },
        "walk.right": {
            frames: [
                { column: 4, row: 0 },
                { column: 5, row: 0 },
                { column: 6, row: 0 },
                { column: 7, row: 0 }
            ],
            frameDuration: 0.15,
            loop: true
        },
        "idle.up": {
            frames: [
                { column: 0, row: 0 }
            ],
            frameDuration: 0.2,
            loop: true
        },
        "walk.up": {
            frames: [
                { column: 0, row: 0 },
                { column: 1, row: 0 },
                { column: 2, row: 0 },
                { column: 3, row: 0 }
            ],
            frameDuration: 0.15,
            loop: true
        }
    }
};

export const NpcSpriteConfig: SpriteConfig = {
    id: "villager",
    src: "/images/npc_tileset.png",
    frameWidth: 16,
    frameHeight: 16,
    scale: 1,
    margin: 0,
    spacing: 0,
    defaultAnimation: "idle.down",
    animations: {
        "idle.down": {
            frames: [
                { column: 8, row: 0 }
            ],
            frameDuration: 0.20,
            loop: true
        },
        "walk.down": {
            frames: [
                { column: 8, row: 0 },
                { column: 9, row: 0 },
                { column: 10, row: 0 },
                { column: 11, row: 0 }
            ],
            frameDuration: 0.15,
            loop: true
        },
        "idle.left": {
            frames: [
                { column: 12, row: 0 }
            ],
            frameDuration: 0.20,
            loop: true
        },
        "walk.left": {
            frames: [
                { column: 12, row: 0 },
                { column: 13, row: 0 },
                { column: 14, row: 0 },
                { column: 15, row: 0 }
            ],
            frameDuration: 0.15,
            loop: true
        },
        "idle.right": {
            frames: [
                { column: 4, row: 0 }
            ],
            frameDuration: 0.05,
            loop: true
        },
        "walk.right": {
            frames: [
                { column: 4, row: 0 },
                { column: 5, row: 0 },
                { column: 6, row: 0 },
                { column: 7, row: 0 }
            ],
            frameDuration: 0.15,
            loop: true
        },
        "idle.up": {
            frames: [
                { column: 0, row: 0 }
            ],
            frameDuration: 0.2,
            loop: true
        },
        "walk.up": {
            frames: [
                { column: 0, row: 0 },
                { column: 1, row: 0 },
                { column: 2, row: 0 },
                { column: 3, row: 0 }
            ],
            frameDuration: 0.15,
            loop: true
        }
    }
};