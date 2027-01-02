import { GameContext } from "./Core/GameContext";
import { DefaultGameConfig, type GameConfig } from "./Config/GameConfig";
import { createGameServices } from "./Config/GameServices";
import { createCharacterServices } from "./Config/CharacterServices";
import { RaceRegistry } from "./Character/RaceRegistry";
import { CharacterClassRegistry } from "./Character/CharacterClassRegistry";
import { RaceType, ClassType } from "./Character/CharacterTypes";
import { DefaultCharacterCreationStrategy } from "./Character/CharacterCreationStrategy";
import { Maps } from "./Config/Maps";
import SpellList from "./Data/SpellList";
import type { SpellConfig } from "./Magic/SpellConfig";

import {
    humanRace,
    elfRace,
    goblinRace,
    orcRace
} from "./Data/Races";

import {
    warriorClass,
    mageClass
} from "./Data/CharacterClasses";

import { Character } from "./Character/Character";
import { ImageCache } from "./Graphics/ImageCache";
import { CharacterSpriteConfigs } from "./Data/CharacterSpriteConfigs";
import { SpriteFactory } from "./Graphics/SpriteFactory";
import { createWalletCommerceBindings } from "./Merchant/CharacterMerchantCustomer";

async function main(): Promise<void> {
    // ==================================================
    // Canvas
    // ==================================================
    const canvas =
        document.querySelector<HTMLCanvasElement>(
            "#game"
        );

    if (!canvas) {
        throw new Error(
            "Game canvas not found."
        );
    }

    const renderingContext = canvas.getContext("2d");

    if (!renderingContext) {
        throw new Error(
            "Unable to create canvas rendering context."
        );
    }

    renderingContext.imageSmoothingEnabled = false;

    // ==================================================
    // Game configuration
    // ==================================================
    const config: GameConfig = {
        ...DefaultGameConfig,
        viewportWidth: 960,
        viewportHeight: 640,
        initialMapId: "town",
        playerId: "player",
        debug: true
    };

    // ==================================================
    // Image cache
    // ==================================================
    const imageCache = new ImageCache();

    const spriteFactory = new SpriteFactory(
        imageCache
    );

    for (const spriteConfig of CharacterSpriteConfigs) {
        spriteFactory.register(spriteConfig);
    }

    // Keep the existing synchronous factory: all registered sprite
    // images must be loaded before character creation begins.
    await spriteFactory.preload();

    // ==================================================
    // Race registry
    // ==================================================
    const raceRegistry = new RaceRegistry()
        .register(
            RaceType.HUMAN,
            humanRace
        )
        .register(
            RaceType.ELF,
            elfRace
        )
        .register(
            RaceType.GOBLIN,
            goblinRace
        )
        .register(
            RaceType.ORC,
            orcRace
        );

    // ==================================================
    // Character class registry
    // ==================================================
    const classRegistry = new CharacterClassRegistry()
        .register(
            ClassType.WARRIOR,
            warriorClass
        )
        .register(
            ClassType.MAGE,
            mageClass
        );

    // ==================================================
    // Character creation strategy
    // ==================================================
    const defaultStrategy =
        new DefaultCharacterCreationStrategy(
            (request, context) => {
                const spriteId = request.spriteId;

                return new Character(
                    {
                        id: request.id,
                        name: request.name,
                        race: request.race,
                        maxHealth: 50,
                        maxMana: 10,
                        attack: 10,
                        defense: 8,
                        spells: [],
                        startingClass: request.characterClass,
                        faction: request.faction,
                        spriteId,
                        initialPosition: { ...request.position },
                        initialDirection: request.direction,
                        movementDuration: 0.15
                    },
                    spriteFactory.create(spriteId),
                    context.spellCastingSystem
                );
            }
        );

    // ==================================================
    // Character services
    // ==================================================
    const characterServices =
        createCharacterServices({
            raceProvider: raceRegistry,
            classProvider: classRegistry,
            defaultStrategy
        });

    // ==================================================
    // Game services
    // ==================================================
    const inventoryCommerce = {
        sellableQuantity(c: any, id: any) { return Math.max(0,(c.inventory.get(id)??0)-(c.equipped.get(id)??0));},
        tryAdd(c: any, id: any, count: any) {
            const total=[...c.inventory.values()].reduce((a,b)=>a+b,0);
            if(total+count>c.capacity) return false;
            c.inventory.set(id,(c.inventory.get(id)??0)+count); return true;
        },
        tryRemove(c: any, id: any, count: any){
            if (inventoryCommerce.sellableQuantity(c, id)<count) return false;
            c.inventory.set(id,(c.inventory.get(id)??0)-count);return true;
        }
    };

    const dependencies = createGameServices({
        canvas,
        config,
        ...characterServices,
        merchantCommerce: createWalletCommerceBindings<Character>(inventoryCommerce),

        // ----------------------------------------------
        // Initialize services requiring GameContext
        // ----------------------------------------------
        initialize(game) {
            characterServices.initialize(game);
        },

        // ----------------------------------------------
        // Character rendering
        // ----------------------------------------------
        drawCharacter(
            context,
            character,
            x,
            y
        ) {
            // Temporary fixed tile size.
            // Eventually retrieve this from the active map.
            const tileSize = 16;

            context.save();
            context.imageSmoothingEnabled = false;

            character.sprite.render(
                context,
                x,
                y,
                tileSize
            );

            // ------------------------------------------
            // Optional character name
            // ------------------------------------------
            if (config.debug) {
                context.fillStyle = "#ffffff";
                context.font = "10px monospace";
                context.textAlign = "center";

                context.fillText(
                    character.name,
                    x + tileSize / 2,
                    y + tileSize -
                        character.sprite.height - 4
                );
            }

            context.restore();
        },

        // ----------------------------------------------
        // Shared clock
        // ----------------------------------------------
        updateClock(game, deltaTime) {
            game.clock.update(deltaTime);
        }
    });


    // ==================================================
    // Create GameContext
    // ==================================================
    console.log("Initializing game context...");

    const game = await GameContext.create(
        config,
        dependencies,
        canvas,
        SpellList as SpellConfig[],
        Maps
    );

    // ==================================================
    // Register events
    // ==================================================
    game.eventBus.subscribe(
        "spell:cast",
        event => {
            console.log(
                "Spell cast:",
                event
            );
        }
    );

    game.worldEvents.register("dungeon-ambush", {
        execute(context) {
            const enemyGroup = context.properties.enemyGroup;

            console.log(
                "Spawn enemy group:",
                enemyGroup
            );

            // Delegate to your future enemy spawn system.
        }
    });


    // ==================================================
    // Start game
    // ==================================================
    console.log("All startup assets loaded.");
    console.log("Starting game...");

    game.start();
    
    // ==================================================
    // Cleanup
    // ==================================================
    window.addEventListener(
        "pagehide",
        () => {
            game.dispose();
            imageCache.clear();
        },
        { once: true }
    );

    // ==================================================
    // Debug access
    // ==================================================
    if (config.debug) {
        Object.assign(window, {
            game,
            imageCache
        });
    }

    console.table(
        game.currentMap.objects.map(object => ({
            id: object.id,
            name: object.name,
            type: object.type,
            layer: object.layer,
            x: object.x,
            y: object.y
        }))
    );

    console.table(
        game.currentMap.getPlayerSpawns()
    );

    // game.teleport("outside-inn");
    // game.teleport("outside-inn");
}


main().catch(error => {
    console.error(
        "Unable to initialize RPG:",
        error
    );
});






// import { GameContext } from "./Core/GameContext";
// import { DefaultGameConfig, type GameConfig } from "./Config/GameConfig";
// import { createGameServices } from "./Config/GameServices";
// import { createCharacterServices } from "./Config/CharacterServices";
// import { RaceRegistry } from "./Character/RaceRegistry";
// import { CharacterClassRegistry } from "./Character/CharacterClassRegistry";
// import { RaceType, ClassType } from "./Character/CharacterTypes";
// import { DefaultCharacterCreationStrategy } from "./Character/CharacterCreationStrategy";
// import { Maps } from "./Config/Maps";
// import SpellList from "./Data/SpellList";
// import type { SpellConfig } from "./Magic/SpellConfig";

// import {
//     humanRace,
//     elfRace,
//     goblinRace,
//     orcRace
// } from "./Data/Races";

// import {
//     warriorClass,
//     mageClass
// } from "./Data/CharacterClasses";

// import { Character } from "./Character/Character";
// import { ImageCache } from "./Graphics/ImageCache";
// import { HeroSpriteConfig } from "./Data/Sprites";
// import { SpriteFactory } from "./Graphics/SpriteFactory";

// async function main(): Promise<void> {
//     // ==================================================
//     // Canvas
//     // ==================================================
//     const canvas =
//         document.querySelector<HTMLCanvasElement>(
//             "#game"
//         );

//     if (!canvas) {
//         throw new Error(
//             "Game canvas not found."
//         );
//     }

//     const renderingContext = canvas.getContext("2d");

//     if (!renderingContext) {
//         throw new Error(
//             "Unable to create canvas rendering context."
//         );
//     }

//     renderingContext.imageSmoothingEnabled = false;

//     // ==================================================
//     // Game configuration
//     // ==================================================
//     const config: GameConfig = {
//         ...DefaultGameConfig,
//         viewportWidth: 960,
//         viewportHeight: 640,
//         initialMapId: "world",
//         playerId: "player",
//         debug: true
//     };

//     // ==================================================
//     // Image cache
//     // ==================================================
//     const imageCache = new ImageCache();

//     const spriteFactory = new SpriteFactory(
//         imageCache
//     );

//     spriteFactory.register({
//         ...HeroSpriteConfig,
//         id: "player",
//         src: "/images/walk_cycle.png"
//     });

//     await spriteFactory.preload();

//     // Supporting different character spritesheets
//     // Once you have additional sprite configurations, you can register them together.
//     // spriteFactory
//     //     .register(HeroSpriteConfig)
//     //     .register(GoblinSpriteConfig)
//     //     .register(OrcSpriteConfig)
//     //     .register(VillagerSpriteConfig);

//     // await spriteFactory.preload();

//     // Then create sprites using their registered identifiers.
//     // const heroSprite = spriteFactory.create("player");

//     // const goblinSprite = spriteFactory.create("goblin");

//     // const orcSprite = spriteFactory.create("orc");

//     // const villagerSprite = spriteFactory.create("villager");

//     // ==================================================
//     // Preload graphical assets
//     // ==================================================

//     // console.log("Loading graphical assets...");

//     // const heroSpritesheet = await imageCache.load(
//     //     "/images/walk_cycle.png"
//     // );

//     // console.log("Spritesheet loaded:", {
//     //     src: heroSpritesheet.src,
//     //     width: heroSpritesheet.naturalWidth,
//     //     height: heroSpritesheet.naturalHeight
//     // });


//     // ==================================================
//     // Race registry
//     // ==================================================
//     const raceRegistry = new RaceRegistry()
//         .register(
//             RaceType.HUMAN,
//             humanRace
//         )
//         .register(
//             RaceType.ELF,
//             elfRace
//         )
//         .register(
//             RaceType.GOBLIN,
//             goblinRace
//         )
//         .register(
//             RaceType.ORC,
//             orcRace
//         );

//     // ==================================================
//     // Character class registry
//     // ==================================================
//     const classRegistry = new CharacterClassRegistry()
//         .register(
//             ClassType.WARRIOR,
//             warriorClass
//         )
//         .register(
//             ClassType.MAGE,
//             mageClass
//         );

//     // ==================================================
//     // Character creation strategy
//     // ==================================================
//     const defaultStrategy =
//         new DefaultCharacterCreationStrategy(
//             (request, context) => {
//                 const spriteId = "player";

//                 return new Character(
//                     {
//                         id: request.id,
//                         name: request.name,
//                         race: request.race,
//                         maxHealth: 50,
//                         maxMana: 10,
//                         attack: 10,
//                         defense: 8,
//                         spells: [],
//                         startingClass: request.characterClass,
//                         faction: request.faction,
//                         spriteId,
//                         initialDirection: "down",
//                         movementDuration: 0.15
//                     },
//                     spriteFactory.create(spriteId),
//                     context.spellCastingSystem
//                 );
//             }
//         );

//     // ==================================================
//     // Character services
//     // ==================================================
//     const characterServices =
//         createCharacterServices({
//             raceProvider: raceRegistry,
//             classProvider: classRegistry,
//             defaultStrategy
//         });

//     // ==================================================
//     // Game services
//     // ==================================================
//     const dependencies = createGameServices({
//         canvas,
//         config,
//         ...characterServices,

//         // ----------------------------------------------
//         // Initialize services requiring GameContext
//         // ----------------------------------------------
//         initialize(game) {
//             characterServices.initialize(game);
//         },

//         // ----------------------------------------------
//         // Character rendering
//         // ----------------------------------------------
//         drawCharacter(
//             context,
//             character,
//             x,
//             y
//         ) {
//             // Temporary fixed tile size.
//             // Eventually retrieve this from the active map.
//             const tileSize = 16;

//             context.save();
//             context.imageSmoothingEnabled = false;

//             character.sprite.render(
//                 context,
//                 x,
//                 y,
//                 tileSize
//             );

//             // ------------------------------------------
//             // Optional character name
//             // ------------------------------------------
//             if (config.debug) {
//                 context.fillStyle = "#ffffff";
//                 context.font = "10px monospace";
//                 context.textAlign = "center";

//                 context.fillText(
//                     character.name,
//                     x + tileSize / 2,
//                     y + tileSize -
//                         character.sprite.height - 4
//                 );
//             }

//             context.restore();
//         },

//         // ----------------------------------------------
//         // Shared clock
//         // ----------------------------------------------
//         updateClock(game, deltaTime) {
//             game.clock.update(deltaTime);
//         }
//     });


//     // ==================================================
//     // Create GameContext
//     // ==================================================
//     console.log("Initializing game context...");

//     const game = await GameContext.create(
//         config,
//         dependencies,
//         canvas,
//         SpellList as SpellConfig[],
//         Maps
//     );

//     // ==================================================
//     // Register events
//     // ==================================================
//     game.eventBus.subscribe(
//         "spell:cast",
//         event => {
//             console.log(
//                 "Spell cast:",
//                 event
//             );
//         }
//     );


//     // ==================================================
//     // Start game
//     // ==================================================
//     console.log("All startup assets loaded.");
//     console.log("Starting game...");

//     game.start();

//     // ==================================================
//     // Cleanup
//     // ==================================================
//     window.addEventListener(
//         "pagehide",
//         () => {
//             game.dispose();
//             imageCache.clear();
//         },
//         { once: true }
//     );

//     // ==================================================
//     // Debug access
//     // ==================================================
//     if (config.debug) {
//         Object.assign(window, {
//             game,
//             imageCache
//         });
//     }
// }


// main().catch(error => {
//     console.error(
//         "Unable to initialize RPG:",
//         error
//     );
// });


