import { Character } from '../Character/Character';
import type { SpellConfig } from '../Magic/SpellConfig';
import { SpellCastingSystem } from '../Magic/Systems/SpellCastingSystem';
import { CombatSystem } from '../Combat/CombatSystem';
import { GameEventBus } from './GameEventBus';
import { GameEngine } from './GameEngine';
import { GameClock } from './GameClock';
import { WorldSpellTargetingSystem } from '../Magic/Systems/WorldSpellTargetingSystem';
import { SpellFactory } from '../Magic/Factories/SpellFactory';
import { SpellEffectFactory } from '../Magic/Factories/SpellEffectFactory';
import { Tilemap } from '../World/Tilemap/Tilemap';
import { TilemapSystem } from '../World/Tilemap/TilemapSystem';
import type { TilemapConfig } from '../Config/TilemapConfig';
import type { GameConfig } from '../Config/GameConfig';
import type { GameDependencies } from '../Data/GameDependencies';
import { TilemapRenderer } from '../World/Rendering/TilemapRenderer';
import { CombatActionFactory } from '../Combat/CombatActionFactory';
import { DefaultRandomSource } from './RandomSource';
import { SpellCastingAdapter } from '../Combat/SpellCastingAdapter';
import { PhysicalDamageStrategy } from '../Combat/Strategies/PhysicalDamageStrategy';
import { TilemapFactory } from '../World/Tilemap/TilemapFactory';
import type { LoadedTiledMap } from '../World/Tilemap/Tiled/TiledTypes';
import type { TilemapAdapter } from '../World/Tilemap/TilemapFactory';
import { MapManager } from '../World/MapManager';
import { TiledMapAdapter } from '../World/Tilemap/Tiled/TiledMapAdapter';
import { TiledMapLoader } from '../World/Tilemap/Tiled/TiledMapLoader';
import type { GameEvents } from '../Events/GameEvents';

// Triggers
import { MapTriggerSystem } from '../World/Triggers/MapTriggerSystem';
import { MapTransitionHandler } from "../World/Tilemap/Objects/MapTransitionHandler";
import { RaceType, ClassType } from '../Character/CharacterTypes';
import { Race } from '../Character/Race';
import { CharacterClass } from '../Character/CharacterClass';
import { FogOfWarRenderer } from "../Graphics/FogOfWar/FogOfWarRenderer";
import { CameraZoomMode } from '../World/Rendering/CameraZoomMode';
import { TeleportHandler } from "../World/Tilemap/Objects/TeleportHandler";
import { WorldEventRegistry } from "../Events/WorldEventRegistry";
import { EventTriggerHandler } from "../World/Tilemap/Objects/EventTriggerHandler";
import { DialogueTriggerHandler } from "../World/Tilemap/Objects/DialogueTriggerHandler";
import { QuestTriggerHandler } from "../World/Tilemap/Objects/QuestTriggerHandler";
import { TrapTriggerHandler } from "../World/Tilemap/Objects/TrapTriggerHandler";
import { DialogueRegistry } from '../Dialogue/DialogueRegistry';
import { DialogueSystem } from '../Dialogue/DialogueSystem';
import { DialogueRenderer } from '../Dialogue/DialogueRenderer';
import { MerchantRegistry } from '../Merchant/MerchantRegistry';
import { MerchantSystem } from '../Merchant/MerchantSystem';
import { MerchantRenderer } from '../Merchant/MerchantRenderer';
import { CharacterMerchantCustomer } from '../Merchant/CharacterMerchantCustomer';
import { createWalletCommerceBindings } from '../Merchant/CharacterMerchantCustomer';

export class GameContext {
    // --------------------------------------------------
    // Core
    // --------------------------------------------------
    public readonly eventBus: GameEventBus<GameEvents>;
    public readonly clock: GameClock;
    public readonly engine: GameEngine;
    public readonly renderingContext: CanvasRenderingContext2D;

    private readonly characterRegistry = new Map<string, Character>();
    private readonly raceRegistry = new Map<RaceType, Race>();
    private readonly classRegistry = new Map<ClassType, CharacterClass>();
    public readonly worldEvents = new WorldEventRegistry();

    // --------------------------------------------------
    // Tilemap
    // --------------------------------------------------
    public readonly tiledMapLoader: TiledMapLoader;
    public readonly tiledMapAdapter: TilemapAdapter<LoadedTiledMap>;
    public readonly tilemapFactory: TilemapFactory<LoadedTiledMap>;
    public readonly mapManager: MapManager<Character>;
    public readonly tilemapSystem: TilemapSystem;
    public readonly mapTriggerSystem: MapTriggerSystem;
    public readonly fogOfWarRenderer = new FogOfWarRenderer();

    private readonly fogEnabledMaps = new Set<string>([
        "dungeon",
        "cave"
    ]);

    // --------------------------------------------------
    // Dialogue
    // --------------------------------------------------
    public readonly dialogueRegistry = new DialogueRegistry();
    public readonly dialogueSystem: DialogueSystem;
    public readonly dialogueRenderer: DialogueRenderer;
    public readonly merchantRegistry = new MerchantRegistry();
    public readonly merchantSystem: MerchantSystem;
    public readonly merchantRenderer: MerchantRenderer;

    // --------------------------------------------------
    // Spells
    // --------------------------------------------------
    public readonly spellFactory: SpellFactory;
    public readonly spellEffectFactory: SpellEffectFactory;
    public readonly spellTargetingSystem: WorldSpellTargetingSystem;
    public readonly spellCastingSystem: SpellCastingSystem;
    public readonly spellCastingAdapter: SpellCastingAdapter<Character>;

    // --------------------------------------------------
    // Combat
    // --------------------------------------------------
    public readonly combatSystem: CombatSystem<Character>;
    public readonly combatActionFactory: CombatActionFactory<Character>;

    // --------------------------------------------------
    // Rendering
    // --------------------------------------------------
    public readonly tilemapRenderer: TilemapRenderer;

    // --------------------------------------------------
    // Internal state
    // --------------------------------------------------
    private initialized = false;
    private disposed = false;
    private transitioning = false;
    private triggerUpdatePending = false;
    private playerCharacter?: Character;
    private elapsedTime = 0;

    // --------------------------------------------------
    // Constructor
    // --------------------------------------------------
    private constructor(
        public readonly config: GameConfig,
        public readonly dependencies: GameDependencies,
        public readonly canvas: HTMLCanvasElement,
        spellConfigs: SpellConfig[],
        mapConfigs: TilemapConfig[]
    ) {
        // ==============================================
        // 1. Canvas
        // ==============================================
        const context = canvas.getContext("2d");

        if (!context) {
            throw new Error(
                "Unable to create Canvas 2D context."
            );
        }

        this.renderingContext = context;
        this.canvas.width = config.viewportWidth;
        this.canvas.height = config.viewportHeight;
        this.renderingContext.imageSmoothingEnabled = false;

        this.merchantRenderer = new MerchantRenderer(
            this.renderingContext
        );

        const merchantCustomer =
            new CharacterMerchantCustomer(
                () => this.player,
                this.dependencies.merchantCommerce
            );

        this.merchantSystem = new MerchantSystem(
            this.merchantRegistry,
            merchantCustomer,
            event => {
                console.log("Merchant transaction:", event);
            }
        );

        this.dialogueRenderer = new DialogueRenderer(
            this.renderingContext
        );

        this.dialogueSystem = new DialogueSystem(
            this.dialogueRegistry,
            {
                charactersPerSecond: 45,

                paginate: text =>
                    this.dialogueRenderer.paginate(text),

                merchant: this.merchantSystem,

                onEvent: event => {
                    if (event.type === "action") {
                        console.log("Dialogue action:", event);
                    }
                }
            }
        );

        // this.dialogueSystem = new DialogueSystem(
        //     this.dialogueRegistry,
        //     {
        //         charactersPerSecond: 45,
        //         paginate: text =>
        //             this.dialogueRenderer.paginate(text),

        //         onEvent: event => {
        //             if (event.type === "action") {
        //                 console.log(
        //                     "Dialogue action:",
        //                     event.action
        //                 );
        //             }
        //         }
        //     }
        // );

        

        // ==============================================
        // 2. Core services
        // ==============================================
        this.eventBus = new GameEventBus<GameEvents>();
        this.clock = new GameClock();

        // ==============================================
        // 3. Tiled tilemap infrastructure
        // ==============================================
        this.tiledMapLoader = new TiledMapLoader();
        this.tiledMapAdapter = new TiledMapAdapter();

        this.tilemapFactory = new TilemapFactory<LoadedTiledMap>(
            this.tiledMapLoader,
            this.tiledMapAdapter
        );

        // ==============================================
        // 4. Map management
        // ==============================================
        this.mapManager = new MapManager<Character>(
            this.tilemapFactory,
            dependencies.characterProvider,
            {
                getId: character =>
                    dependencies.characterWorld.getId(character),
                getTilePosition: character =>
                    dependencies.characterWorld.getTilePosition(character),
                placeAtSpawn: (character, spawn) => {
                    // setTilePosition teleports TileMovement and synchronizes
                    // the sprite. Set facing first so the animation is correct.
                    character.setDirection(spawn.direction);

                    dependencies.characterWorld.setTilePosition(
                        character,
                        { ...spawn.position }
                    );
                }
            }
        );

        for (const mapConfig of mapConfigs) {
            this.mapManager.register(mapConfig);
        }

        // ==============================================
        // 5. World system
        // ==============================================
        this.tilemapSystem = new TilemapSystem(
            this.mapManager,
            this.eventBus,
            this.clock,
            dependencies.characterWorld
        );

        // ==================================================
        // Spell effect factory
        // ==================================================
        this.spellEffectFactory = new SpellEffectFactory();

        // ==============================================
        // 6. Spell factory
        // ==============================================
        this.spellFactory = new SpellFactory(
            spellConfigs
        );

        // ==================================================
        // Register spell creators
        // ==================================================
        dependencies.configureSpells(
            this.spellFactory,
            this.spellEffectFactory
        );

        // ==============================================
        // 7. Spell targeting
        // ==============================================
        this.spellTargetingSystem = new WorldSpellTargetingSystem(
            () => this.mapManager.characters
        );

        // ==============================================
        // 8. Spell casting
        // ==============================================
        this.spellCastingSystem = new SpellCastingSystem(
            this.eventBus,
            this.spellTargetingSystem,
            this.clock
        );

        // ==============================================
        // 9. Combat spell adapter
        // ==============================================
        this.spellCastingAdapter =  new SpellCastingAdapter<Character>(
            request => this.spellCastingSystem.cast(
                request.caster,
                request.spellId,
                request.targets,
                request.position
            )
        )

        // ==============================================
        // 10. Combat
        // ==============================================
        this.combatSystem = new CombatSystem<Character>(
            this.eventBus,
            this.spellCastingAdapter,
            this.clock,
            new DefaultRandomSource()
        );

        this.combatActionFactory = new CombatActionFactory<Character>(
            new PhysicalDamageStrategy()
        );

        // ==============================================
        // 11. Map triggers
        // ==============================================

        this.mapTriggerSystem = new MapTriggerSystem();

        const transitionHandler =
            new MapTransitionHandler(this);

        this.mapTriggerSystem.register(
            "EntryPoint",
            transitionHandler
        );

        this.mapTriggerSystem.register(
            "MapTransition",
            transitionHandler
        );

        this.mapTriggerSystem.register(
            "Teleport",
            new TeleportHandler(this)
        );

        this.mapTriggerSystem.register(
            "Event",
            new EventTriggerHandler(this.worldEvents)
        );

        this.mapTriggerSystem.register(
            "Dialogue",
            new DialogueTriggerHandler(
                dependencies.dialogueTriggers
            )
        );

        this.mapTriggerSystem.register(
            "Quest",
            new QuestTriggerHandler(
                dependencies.questTriggers
            )
        );

        this.mapTriggerSystem.register(
            "Trap",
            new TrapTriggerHandler(
                dependencies.trapTriggers
            )
        );

        this.mapTriggerSystem.register(
            "Dialogue",
            new DialogueTriggerHandler(
                this.dialogueSystem
            )
        );

        // ==============================================
        // 11. Map triggers
        // ==============================================

        // this.mapTriggerSystem = new MapTriggerSystem();

        // const transitionHandler =
        //     new MapTransitionHandler(this);

        // this.mapTriggerSystem.register(
        //     "EntryPoint",
        //     transitionHandler
        // );

        // this.mapTriggerSystem.register(
        //     "MapTransition",
        //     transitionHandler
        // );

        // this.mapTriggerSystem.register(
        //     "Teleport",
        //     new TeleportHandler(this)
        // );

        // ==============================================
        // 12. Rendering
        // ==============================================
        this.tilemapRenderer =
            new TilemapRenderer(
                this.renderingContext,
                {
                    debug: true,
                    culling: false,
                    drawGrid: true,
                    drawTileBounds: true,
                    showMissingTiles: true
                }
            );

        // ==============================================
        // 13. Camera
        // ==============================================
        this.camera.resize(
            config.viewportWidth,
            config.viewportHeight
        );

        // ==============================================
        // 14. Game engine
        // ==============================================

        // Instantiate the engine last, after all its
        // dependencies have been constructed.
        this.engine = new GameEngine(this);
    }

    // --------------------------------------------------
    // Accessors
    // --------------------------------------------------

    public get gameClock(): GameClock {
        return this.clock;
    }

    public get currentMap(): Tilemap {
        return this.mapManager.currentMap;
    }

    public get characters(): readonly Character[] {
        return this.mapManager.characters;
    }

    public get player(): Character {

        if (!this.playerCharacter) {
            throw new Error(
                "Player has not been initialized."
            );
        }

        return this.playerCharacter;
    }

    public get camera() {
        return this.dependencies.camera;
    }

    public get input() {
        return this.dependencies.input;
    }

    public get ui() {
        return this.dependencies.ui;
    }

    public get stateMachine() {
        return this.dependencies.states;
    }

    public get characterRenderer() {
        return this.dependencies.characterRenderer;
    }

    public get isInitialized(): boolean {
        return this.initialized;
    }

    public get isDisposed(): boolean {
        return this.disposed;
    }

    public get isTransitioning(): boolean {
        return this.transitioning;
    }

    public get elapsedSeconds(): number {
        return this.elapsedTime;
    }

    public get elapsedMilliseconds(): number {
        return this.elapsedTime * 1000;
    }

    // --------------------------------------------------
    // Asynchronous factory
    // --------------------------------------------------
    public static async create(
        config: GameConfig,
        dependencies: GameDependencies,
        canvas: HTMLCanvasElement,
        spellConfigs: SpellConfig[],
        mapConfigs: TilemapConfig[]
    ): Promise<GameContext> {
        const game = new GameContext(
            config,
            dependencies,
            canvas,
            spellConfigs,
            mapConfigs
        );

        try {
            await game.initialize();

            return game;
        } catch (error) {
            game.dispose();

            throw error;
        }
    }

    // --------------------------------------------------
    // Initialization
    // --------------------------------------------------
    private async initialize(): Promise<void> {
        if (this.initialized) {
            return;
        }

        // Initialize shared gameplay services.
        this.dependencies.initialize?.(this);

        // await this.dialogueRegistry.load(
        //     "/dialogue/innkeeper.json"
        // );

        await this.merchantRegistry.load(
            "/merchants/town-merchants.json"
        );

        const definitions = await Promise.all(
            [
                "innkeeper",
                "blacksmith",
                "arms",
                "potionmaster"
            ].map(id =>
                this.dialogueRegistry.load(
                    `/dialogue/${id}.json`
                )
            )
        );

        for (const definition of definitions) {
            this.merchantRegistry.validateDialogue(
                definition
            );
        }

        // As you add more NPCs, you can load their dialogue files together:
        // await Promise.all([
        //     this.dialogueRegistry.load(
        //         "/dialogue/innkeeper.json"
        //     ),
        //     this.dialogueRegistry.load(
        //         "/dialogue/blacksmith.json"
        //     ),
        //     this.dialogueRegistry.load(
        //         "/dialogue/villager.json"
        //     )
        // ]);

        // Read the player entry before activating the initial map.
        const initialMap = await this.mapManager.load(
            this.config.initialMapId
        );

        console.log("Loaded map objects:", initialMap.objects);

        console.table(
            initialMap.objects.map(object => ({
                name: object.name,
                type: object.type,
                x: object.x,
                y: object.y
            }))
        );

        console.log(
            "Player spawns:",
            initialMap.getPlayerSpawns()
        );

        const spawn = initialMap.getPlayerSpawn("default");

        if (!initialMap.isWalkable(spawn.position.x, spawn.position.y)) {
            throw new Error(
                `Map "${initialMap.id}": the default player entry is not walkable.`
            );
        }

        // Construct the player exactly once using the existing adapter.
        // The player definition ID is config.playerId, not a map object name.
        const player = this.dependencies.characterProvider.createFromSpawn({
            id: this.config.playerId,
            characterId: this.config.playerId,
            position: { ...spawn.position },
            direction: spawn.direction
        });

        const map = await this.mapManager.activate(
            this.config.initialMapId,
            [player],
            { characterId: player.id, spawnId: spawn.id }
        );

        this.playerCharacter = player;

        this.synchronizeMapTriggers();

        // Configure camera.
        this.configureCamera(map);

        this.configureMapVisuals(
            this.fogEnabledMaps.has(map.id)
        );

        // Initialize input after the world is ready.
        this.input.initialize();
        this.initialized = true;
    }

    public configureMapVisuals(
        fogEnabled: boolean
    ): void {

        this.fogOfWarRenderer.configure({
            enabled: fogEnabled,
            mode: "radial",
            radius: 6,
            innerRadius: 3,
            opacity: 1,
            color: "#000000"
        });
    }

    public registerRace(
        type: RaceType,
        race: Race
    ): void {
        this.raceRegistry.set(type, race);
    }

    public registerCharacterClass(
        type: ClassType,
        characterClass: CharacterClass
    ): void {
        this.classRegistry.set(type, characterClass);
    }

    public getRace(type: RaceType): Race {
        const race = this.raceRegistry.get(type);

        if (!race) {
            throw new Error(
                `Race '${type}' is not registered`
            );
        }

        return race;
    }

    public getCharacterClass(
        type: ClassType
    ): CharacterClass {
        const characterClass = this.classRegistry.get(type);

        if (!characterClass) {
            throw new Error(
                `Character class '${type}' is not registered`
            );
        }

        return characterClass;
    }

    // --------------------------------------------------
    // Character queries
    // --------------------------------------------------
    public getCharacter(
        id: string
    ): Character | undefined {
        return this.tilemapSystem.getCharacter(id);
    }

    public requireCharacter(id: string): Character {
        const character = this.getCharacter(id);

        if (!character) {
            throw new Error(
                `Character not found: ${id}`
            );
        }

        return character;
    }

    // --------------------------------------------------
    // Map loading
    // --------------------------------------------------
    public async loadMap(id: string): Promise<Tilemap> {
        this.assertNotDisposed();

        return this.mapManager.load(id);
    }

    // --------------------------------------------------
    // Map transitions
    // --------------------------------------------------
    public async transition(
        mapId: string,
        spawnId: string
    ): Promise<void> {
        this.assertNotDisposed();

        if (this.transitioning) {
            return;
        }

        this.transitioning = true;
        this.input.clear();

        try {
            // Preload before the activation so disposal during loading
            // cannot trigger a map transition after the game is stopped.
            await this.mapManager.load(mapId);
            this.assertNotDisposed();

            // Preserve the player rather than creating a fresh character.
            const player = this.player;

            // MapManager resolves the named PlayerSpawn/EntryPoint,
            // validates it against NPC spawns, then teleports the player
            // and publishes the new active map.
            const map = await this.mapManager.activate(
                mapId,
                [player],
                { characterId: player.id, spawnId }
            );

            this.assertNotDisposed();

            this.playerCharacter = player;

            this.synchronizeMapTriggers();

            // this.mapTriggerSystem.reset();

            this.configureCamera(map);

            this.configureMapVisuals(
                this.fogEnabledMaps.has(map.id)
            );
        } finally {
            this.transitioning = false;

            this.input.clear();
        }
    }

    // --------------------------------------------------
    // Teleportation
    // --------------------------------------------------
    public teleport(spawnId: string): void {
        this.assertNotDisposed();

        if (this.transitioning) {
            return;
        }

        const map = this.currentMap;
        const player = this.player;

        const spawn = map.getPlayerSpawn(spawnId);
        const position = { ...spawn.position };

        this.tilemapSystem.teleportEntity(
            player,
            position
        );

        player.setDirection(spawn.direction);

        this.synchronizeMapTriggers();

        this.camera.snapTo(
            this.getPlayerWorldPosition()
        );
    }

    private synchronizeMapTriggers(): void {
        const map = this.currentMap;

        const position =
            this.dependencies.characterWorld
                .getWorldPosition(
                    this.player,
                    map
                );

        this.mapTriggerSystem.synchronize(
            map,
            position
        );
    }

    // --------------------------------------------------
    // Camera
    // --------------------------------------------------
    private configureCamera(map: Tilemap): void {
        this.camera.setBounds(
            map.pixelWidth,
            map.pixelHeight
        );

        this.camera.setClampToMap(false);
        this.camera.setSmoothing(0);

        this.camera.setZoomMode(
            CameraZoomMode.Fixed
        );

        this.camera.setZoom(3);

        this.camera.snapTo(
            this.getPlayerWorldPosition()
        );
    }

    // --------------------------------------------------
    // Update
    // --------------------------------------------------
    public update(deltaTime: number): void {
        if (!this.initialized || this.disposed) {
            return;
        }

        // ==============================================
        // Input
        // ==============================================
        this.input.update(deltaTime);

        // ==============================================
        // Map transition
        // ==============================================
        if (this.transitioning) {
            this.ui.update(deltaTime);

            return;
        }

        if (this.dialogueSystem.isActive) {
            this.dialogueSystem.update(
                deltaTime,
                this.input
            );

            return;
        }

        // ==============================================
        // Game state
        // ==============================================
        this.stateMachine.update(deltaTime);

        const updateWorld = this.stateMachine.allowsWorldUpdate;
        const updateCombat = this.stateMachine.allowsCombatUpdate;
        const updateGameplay = updateWorld || updateCombat;

        const characters = [...this.characters];

        // ==============================================
        // Simulation clock and spells
        // ==============================================
        if (updateGameplay) {
            this.elapsedTime += deltaTime;

            this.dependencies.updateClock(
                this,
                deltaTime
            );

            this.updateSpells(deltaTime);
        }

        // ==============================================
        // Advance existing character movements
        // ==============================================
        if (updateWorld) {
            for (const character of characters) {
                character.updateMovement(deltaTime);
            }

            // Check whether the player has reached
            // an entry point or teleport trigger.
            this.updateMapTriggers();

            // A transition may have just started.
            if (this.transitioning) {
                this.ui.update(deltaTime);
                return;
            }

            // Request the next tile movement.
            this.updateMovement(deltaTime);
        }
        // if (updateWorld) {
        //     for (const character of characters) {
        //         character.updateMovement(deltaTime);
        //     }

        //     // Request the next tile movement before
        //     // synchronizing sprite animations.

        //     this.updateMovement(deltaTime);
        // }

        // ==============================================
        // Character gameplay state
        // ==============================================
        if (updateGameplay) {
            this.updateCharacters(deltaTime);
        }

        // ==============================================
        // Combat
        // ==============================================
        if (updateCombat) {
            this.updateCombat(deltaTime);
        }

        // ==============================================
        // Sprite animations
        // ==============================================
        if (updateGameplay) {
            for (const character of characters) {
                character.updateAnimation(deltaTime);
            }
        }

        // ==============================================
        // Map triggers and camera
        // ==============================================
        if (updateWorld) {
            // this.updateMapTriggers();
            this.updateCamera(deltaTime);
        }

        // ==============================================
        // UI
        // ==============================================
        this.ui.update(deltaTime);
    }

    // --------------------------------------------------
    // Spell updates
    // --------------------------------------------------
    private updateSpells(deltaTime: number): void {
        this.dependencies.updateSpells?.(
            this,
            deltaTime
        );
    }

    // --------------------------------------------------
    // Character updates
    // --------------------------------------------------

    private updateCharacters(deltaTime: number): void {
        // Use a snapshot so that adding or removing
        // characters does not disrupt iteration.
        const characters = [...this.characters];

        for (const character of characters) {
            this.dependencies.characterWorld.update(
                character,
                deltaTime
            );
        }
    }

    // --------------------------------------------------
    // Movement
    // --------------------------------------------------
    private updateMovement(deltaTime: number): void {
        this.dependencies.movement.update(
            deltaTime,
            this,
            this.tilemapSystem.getNavigationGrid(
                this.player
            )
        );
    }

    // --------------------------------------------------
    // Combat updates
    // --------------------------------------------------

    private updateCombat(deltaTime: number): void {
        this.dependencies.updateCombat?.(
            this,
            deltaTime
        );
    }

    // --------------------------------------------------
    // Map triggers
    // --------------------------------------------------
    private updateMapTriggers(): void {
        if (
            this.triggerUpdatePending ||
            this.dialogueSystem.isActive
        ) {
            return;
        }

        const map = this.currentMap;

        const position =
            this.dependencies.characterWorld
                .getWorldPosition(
                    this.player,
                    map
                );

        const interactPressed =
            this.input.wasPressed("interact");

        this.triggerUpdatePending = true;

        void this.mapTriggerSystem
            .update(
                map,
                position,
                interactPressed
            )
            .catch(error => {
                console.error(
                    "Map trigger failed:",
                    error
                );
            })
            .finally(() => {
                this.triggerUpdatePending = false;
            });
    }

    // private updateMapTriggers(): void {
    //     if (
    //         this.triggerUpdatePending ||
    //         this.transitioning ||
    //         this.player.isMoving
    //     ) {
    //         return;
    //     }

    //     const map = this.currentMap;

    //     const position =
    //         this.dependencies.characterWorld
    //             .getWorldPosition(
    //                 this.player,
    //                 map
    //             );

    //     this.triggerUpdatePending = true;

    //     void this.mapTriggerSystem.update(
    //         map,
    //         position,
    //         this.input.wasPressed("interact"),
    //         this.elapsedTime
    //     )
    //     .catch(error => {

    //         console.error(
    //             "Map trigger failed:",
    //             error
    //         );
    //     })
    //     .finally(() => {

    //         this.triggerUpdatePending = false;
    //     });
    // }

    // private updateMapTriggers(): void {
    //     if (
    //         this.triggerUpdatePending ||
    //         this.transitioning ||
    //         this.player.isMoving
    //     ) {
    //         return;
    //     }

    //     const map = this.currentMap;

    //     const position = this.dependencies.characterWorld
    //         .getWorldPosition(
    //             this.player,
    //             map
    //         );

    //     this.triggerUpdatePending = true;

    //     void this.mapTriggerSystem.update(
    //         map,
    //         position,
    //         this.input.wasPressed("interact")
    //     )
    //     .catch(error => {
    //         console.error(
    //             "Map trigger failed:",
    //             error
    //         );
    //     })
    //     .finally(() => {
    //         this.triggerUpdatePending = false;
    //     });
    // }

    // --------------------------------------------------
    // Camera updates
    // --------------------------------------------------
    private updateCamera(deltaTime: number): void {
        this.camera.follow(
            this.getPlayerWorldPosition()
        );

        this.camera.update(deltaTime);
    }

    // --------------------------------------------------
    // Rendering
    // --------------------------------------------------
    public render(interpolation: number = 0): void {
        if (!this.initialized || this.disposed) {
            return;
        }

        const context = this.renderingContext;
        context.save();

        try {
            // ==============================================
            // Screen space
            // ==============================================

            context.setTransform(
                1, 0,
                0, 1,
                0, 0
            );

            context.globalAlpha = 1;

            context.globalCompositeOperation =
                "source-over";

            context.imageSmoothingEnabled = false;

            context.clearRect(
                0,
                0,
                this.canvas.width,
                this.canvas.height
            );

            context.fillStyle =
                this.config.backgroundColor;

            context.fillRect(
                0,
                0,
                this.canvas.width,
                this.canvas.height
            );

            // ==============================================
            // World space
            // ==============================================

            context.save();

            try {
                // Apply camera zoom to all world renderers.
                context.scale(
                    this.camera.zoom,
                    this.camera.zoom
                );

                // Render ground and decorations.
                this.tilemapRenderer.renderBackground(
                    this.currentMap,
                    this.camera,
                    this.elapsedMilliseconds
                );

                // Render characters.
                context.save();

                try {
                    this.characterRenderer.render(
                        this.characters,
                        this.camera,
                        interpolation,
                        this.currentMap
                    );
                } finally {
                    context.restore();
                }

                // Render foreground layers.
                this.tilemapRenderer.renderForeground(
                    this.currentMap,
                    this.camera,
                    this.elapsedMilliseconds
                );

            } finally {
                // Remove camera zoom.
                context.restore();
            }

            // ==============================================
            // Fog of war
            // ==============================================
            this.renderFogOfWar();

            // ==============================================
            // Screen space UI
            // ==============================================
            context.save();

            try {
                this.stateMachine.render(context);
            } finally {
                context.restore();
            }

            context.save();

            try {
                this.ui.render(context);
            } finally {
                context.restore();
            }

            // ==============================================
            // Debug HUD
            // ==============================================
            if (this.config.debug) {
                this.renderTilemapDebug();
            }

            this.dialogueRenderer.render(
                this.dialogueSystem.view
            );

            this.merchantRenderer.render(
                this.merchantSystem.view
            );

        } finally {
            context.restore();
        }
    }

    private renderTilemapDebug(): void {
        const context = this.renderingContext;

        const stats =
            this.tilemapRenderer.getStats();

        const map = this.currentMap;

        const lines = [
            `Map: ${map.id}`,
            `Map size: ${map.width} x ${map.height}`,
            `Tile size: ${map.tileWidth} x ${map.tileHeight}`,
            `Camera: ${this.camera.x.toFixed(1)}, ` +
                `${this.camera.y.toFixed(1)}`,
            `Viewport: ${this.camera.width} x ` +
                `${this.camera.height}`,
            `Layers: ${stats.layersRendered}`,
            `Tiles visited: ${stats.tilesVisited}`,
            `Tiles rendered: ${stats.tilesRendered}`,
            `Missing tiles: ${stats.tilesMissing}`,
            `Characters: ${this.characters.length}`,
            `FPS: ${this.engine.statistics.fps.toFixed(1)}`
        ];

        context.save();

        try {
            context.setTransform(
                1, 0, 0, 1, 0, 0
            );

            context.globalAlpha = 1;
            context.fillStyle = "rgba(0,0,0,0.8)";

            context.fillRect(
                8,
                8,
                290,
                lines.length * 18 + 16
            );

            context.font = "12px monospace";
            context.textBaseline = "top";
            context.textAlign = "left";

            lines.forEach((line, index) => {
                context.fillStyle = "#ffffff";

                context.fillText(
                    line,
                    16,
                    16 + index * 18
                );
            });

        } finally {
            context.restore();
        }
    }

    // --------------------------------------------------
    // Loading overlay
    // --------------------------------------------------

    private renderLoadingOverlay(): void {
        const context = this.renderingContext;
        context.save();

        context.fillStyle = "rgba(0, 0, 0, 0.6)";

        context.fillRect(
            0,
            0,
            this.canvas.width,
            this.canvas.height
        );

        context.fillStyle = "#ffffff";
        context.font = "20px monospace";
        context.textAlign = "center";
        context.textBaseline = "middle";

        context.fillText(
            "Loading map...",
            this.canvas.width / 2,
            this.canvas.height / 2
        );

        context.restore();
    }

    // --------------------------------------------------
    // Debug rendering
    // --------------------------------------------------
    private renderDebugInformation(): void {
        const context = this.renderingContext;

        const position =
            this.dependencies.characterWorld
                .getTilePosition(this.player);

        const lines = [
            `FPS: ${this.engine.fps.toFixed(1)}`,
            `Map: ${this.currentMap.id}`,
            `Player: ${position.x}, ${position.y}`,
            `Characters: ${this.characters.length}`,
            `Tiles: ${this.currentMap.registry.size}`,
            `Time: ${this.elapsedTime.toFixed(2)}`
        ];

        context.save();
        context.fillStyle = "rgba(0, 0, 0, 0.7)";

        context.fillRect(
            8,
            8,
            240,
            lines.length * 20 + 12
        );

        context.fillStyle = "#ffffff";
        context.font = "14px monospace";
        context.textAlign = "left";
        context.textBaseline = "top";

        lines.forEach((line, index) => {
            context.fillText(
                line,
                16,
                16 + index * 20
            );
        });

        context.restore();
    }

    // --------------------------------------------------
    // Resize
    // --------------------------------------------------
    public resize(
        width: number,
        height: number
    ): void {
        this.canvas.width = width;
        this.canvas.height = height;

        this.renderingContext.imageSmoothingEnabled =
            false;

        this.camera.resize(width, height);

        if (this.initialized) {
            this.configureCamera(this.currentMap);
        }
    }

    // --------------------------------------------------
    // Lifecycle
    // --------------------------------------------------
    public start(): void {
        this.assertNotDisposed();

        if (!this.initialized) {
            throw new Error(
                "GameContext has not been initialized."
            );
        }

        this.engine.start();
    }

    public stop(): void {
        this.engine.stop();
    }

    public pause(): void {
        this.engine.pause();
    }

    public resume(): void {
        this.engine.resume();
    }

    public dispose(): void {
        if (this.disposed) {
            return;
        }

        this.disposed = true;
        this.engine.stop();
        this.input.dispose();
        this.mapTriggerSystem.reset();
        this.initialized = false;
    }

    private assertNotDisposed(): void {
        if (this.disposed) {
            throw new Error(
                "GameContext has been disposed."
            );
        }
    }

    private getPlayerWorldPosition() {
        const position = this.player.visualPosition;
        const map = this.currentMap;

        return {
            x: (position.x + 0.5) * map.tileWidth,
            y: (position.y + 0.5) * map.tileHeight
        };
    }

    private renderFogOfWar(): void {
        if (!this.fogOfWarRenderer.enabled) {
            return;
        }

        this.fogOfWarRenderer.render(
            this.renderingContext,
            this.camera,
            this.getPlayerWorldPosition(),
            this.currentMap.tileWidth
        );
    }
}
