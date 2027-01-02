import type { GameContext } from "../Core/GameContext";
import type { GameConfig } from "./GameConfig";

import type {
    GameDependencies,
    GameCamera,
    GameUI,
    GameStateController,
    GameCharacterRenderer,
    CharacterWorldAdapter,
    WorldMovementSystem
} from "../Data/GameDependencies";

// Characters
import { Character } from "../Character/Character";
import { CharacterSpawnAdapter, type CharacterDefinitionProvider, type CharacterFactory } from "../Character/CharacterSpawnAdapter";
import { RPGCharacterWorldAdapter } from "../Character/CharacterWorldAdapter";
import type { CharacterSpawnConfigurator } from "../Character/CharacterSpawnAdapter";

// Input
import { InputManager } from "../Input/InputManager";

// Rendering
import { Camera } from "../World/Rendering/Camera";
import { CharacterRenderer } from "../World/Rendering/CharacterRenderer";

// State
import { GameStateMachine } from "../State/GameStateMachine";

// UI
import { UIManager } from "../UI/UIManager";

// Movement
import { RPGWorldMovementSystem } from "../World/Movement/WorldMovementSystem";

// Magic
import { configureSpells } from "./ConfigureSpells";
import type { ActionInput } from "../Input/InputManager";
import { CameraZoomMode } from "../World/Rendering/CameraZoomMode";
import type { CharacterCommerceBindings } from "../Merchant/CharacterMerchantCustomer";

// ======================================================
// Service configuration
// ======================================================

export interface GameServiceOptions<
    TCharacterDefinition,
    TCharacterConfig
> {
    readonly canvas: HTMLCanvasElement;
    readonly config: GameConfig;
    merchantCommerce: CharacterCommerceBindings<Character>;

    readonly characterRegistry:
        CharacterDefinitionProvider<
            TCharacterDefinition
        >;

    readonly characterFactory:
        CharacterFactory<
            TCharacterConfig,
            Character
        >;

    readonly configureSpawn:
        CharacterSpawnConfigurator<
            TCharacterDefinition,
            TCharacterConfig
        >;

    readonly drawCharacter: (
        context: CanvasRenderingContext2D,
        character: Character,
        x: number,
        y: number,
        interpolation: number
    ) => void;

    readonly updateClock: (
        game: GameContext,
        deltaTime: number
    ) => void;

    readonly updateSpells?: (
        game: GameContext,
        deltaTime: number
    ) => void;

    readonly updateCombat?: (
        game: GameContext,
        deltaTime: number
    ) => void;

    readonly overrides?: Partial<{
        input: ActionInput;
        camera: GameCamera;
        characterWorld: CharacterWorldAdapter;
        characterRenderer: GameCharacterRenderer;
        ui: GameUI;
        states: GameStateController;
        movement: WorldMovementSystem;
    }>;

    readonly initialize?: (
        game: GameContext
    ) => void;
}

// ======================================================
// Game service factory
// ======================================================

export function createGameServices<TCharacterDefinition, TCharacterConfig>(
    options: GameServiceOptions<
        TCharacterDefinition,
        TCharacterConfig
    >
): GameDependencies {
    const {
        canvas,
        config,
        overrides
    } = options;

    // --------------------------------------------------
    // 1. Rendering context
    // --------------------------------------------------
    const context = canvas.getContext("2d");

    if (!context) {
        throw new Error(
            "Unable to initialize Canvas rendering context."
        );
    }

    context.imageSmoothingEnabled = false;

    // --------------------------------------------------
    // 2. Character provider
    // --------------------------------------------------
    const characterSpawnAdapter =
        new CharacterSpawnAdapter<
            TCharacterDefinition,
            TCharacterConfig,
            Character
        >(
            options.characterRegistry,
            options.characterFactory,
            options.configureSpawn
        );

    // --------------------------------------------------
    // 3. Character world adapter
    // --------------------------------------------------
    const characterWorld =
        overrides?.characterWorld ??
        new RPGCharacterWorldAdapter();

    // --------------------------------------------------
    // 4. Input manager
    // --------------------------------------------------

    const inputManager =
        overrides?.input ??
        new InputManager();

    // --------------------------------------------------
    // 5. Camera
    // --------------------------------------------------

    const camera = new Camera(
        config.viewportWidth,
        config.viewportHeight,
        {
            zoom: 3,

            zoomMode: CameraZoomMode.Fixed,

            smoothing: 0,

            pixelPerfect: true,

            clampToMap: false
        }
    );
    // const camera =
    //     overrides?.camera ??
    //     new Camera(
    //         config.viewportWidth,
    //         config.viewportHeight
    //     );

    // --------------------------------------------------
    // 6. Character renderer
    // --------------------------------------------------

    const characterRenderer =
        overrides?.characterRenderer ??
        new CharacterRenderer(
            context,
            characterWorld,
            options.drawCharacter
        );

    // --------------------------------------------------
    // 7. Game state machine
    // --------------------------------------------------

    const stateMachine =
        overrides?.states ??
        new GameStateMachine();

    // --------------------------------------------------
    // 8. UI manager
    // --------------------------------------------------

    const uiManager =
        overrides?.ui ??
        new UIManager();

    // --------------------------------------------------
    // 9. World movement system
    // --------------------------------------------------

    const movementSystem =
        overrides?.movement ??
        new RPGWorldMovementSystem(
            inputManager
        );

    // --------------------------------------------------
    // 10. Assemble dependencies
    // --------------------------------------------------

    const dependencies: GameDependencies = {
        characterProvider: characterSpawnAdapter,
        characterWorld,
        input: inputManager,
        camera,
        characterRenderer,
        merchantCommerce: options.merchantCommerce,
        ui: uiManager,
        states: stateMachine,
        movement: movementSystem,
        dialogueTriggers: {
            start(request) {
                console.log(
                    "Dialogue requested:",
                    request
                );

                return false;
            }
        },
        questTriggers: {
            execute(request) {
                console.log(
                    "Quest action requested:",
                    request
                );

                return false;
            }
        },

        trapTriggers: {
            activate(request, object) {
                console.log(
                    "Trap activated:",
                    request,
                    object
                );

                return false;
            }
        },
        configureSpells,
        updateClock: options.updateClock,
        updateSpells: options.updateSpells,
        updateCombat: options.updateCombat,
        initialize: options.initialize
    };

    return dependencies;
}