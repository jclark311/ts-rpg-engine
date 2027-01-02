import { Character } from "../Character/Character";
import type { Vector2 } from "../Graphics/SpriteTypes";
import { GameContext } from "../Core/GameContext";
import type { Tilemap } from "../World/Tilemap/Tilemap";
import type { MapCharacterProvider } from "../World/MapManager";
import type { CameraViewport } from "../World/Rendering/TilemapRenderer";
import { SpellFactory } from "../Magic/Factories/SpellFactory";
import type { SpellEffectFactory } from "../Magic/Factories/SpellEffectFactory";
import type { NavigationGrid } from "../World/Tilemap/Collision/NavigationGrid";
import type { InputAction } from "../Input/InputManager";
import type { CameraZoomMode } from "../World/Rendering/CameraZoomMode";
import type { ActionInput } from "../Input/InputManager";
import type { DialogueTriggerService } from "../World/Tilemap/Objects/DialogueTriggerHandler";
import type { QuestTriggerService } from "../World/Tilemap/Objects/QuestTriggerHandler";
import type { TrapTriggerService } from "../World/Tilemap/Objects/TrapTriggerHandler";
import type { CharacterCommerceBindings } from "../Merchant/CharacterMerchantCustomer";

export interface Updatable {
    update(deltaTime: number): void;
}

export interface GameInput extends Updatable {
    initialize(): void;
    dispose(): void;
    clear(): void;
    isDown(action: InputAction): boolean;
    wasPressed(action: InputAction): boolean;
    wasReleased(action: InputAction): boolean;
}

export interface GameCamera extends CameraViewport, Updatable {
    readonly screenWidth: number;
    readonly screenHeight: number;
    readonly mode: CameraZoomMode;
    readonly center: Vector2;
    readonly isClamped: boolean;

    setClampToMap(enabled: boolean): void;

    setSmoothing(value: number): void;

    setZoom(zoom: number): void;

    setZoomMode(mode: CameraZoomMode): void;

    snapTo(position: Vector2): void;

    worldToScreen(position: Vector2): Vector2;

    screenToWorld(position: Vector2): Vector2;

    apply(context: CanvasRenderingContext2D): void;

    follow(position: Vector2): void;

    setBounds(
        width: number,
        height: number
    ): void;

    resize(
        width: number,
        height: number
    ): void;

    setZoom(zoom: number): void;

    setZoomMode(mode: CameraZoomMode): void;

    setPixelPerfect(enabled: boolean): void;

    worldToScreen(
        position: Vector2
    ): Vector2;

    screenToWorld(
        position: Vector2
    ): Vector2;
}

export interface GameCharacterRenderer {
    render(
        characters: readonly Character[],
        camera: CameraViewport,
        interpolation: number,
        map: Tilemap
    ): void;
}

export interface GameUI extends Updatable {
    render(
        context: CanvasRenderingContext2D
    ): void;
}

export interface GameStateController extends Updatable {
    readonly allowsWorldUpdate: boolean;
    readonly allowsCombatUpdate: boolean;

    render(
        context: CanvasRenderingContext2D
    ): void;
}

export interface CharacterWorldAdapter {
    getId(character: Character): string;

    getTilePosition(
        character: Character
    ): Vector2;

    getWorldPosition(
        character: Character,
        map: Tilemap
    ): Vector2;

    setTilePosition(
        character: Character,
        position: Vector2
    ): void;

    moveTo(
        character: Character,
        position: Vector2
    ): boolean;

    update(
        character: Character,
        deltaTime: number
    ): void;
}

export interface WorldMovementSystem {
    update(
        deltaTime: number,
        game: GameContext,
        navigation: NavigationGrid
    ): void;
}

export interface GameDependencies {
    characterProvider: MapCharacterProvider<Character>;
    characterWorld: CharacterWorldAdapter;
    dialogueTriggers: DialogueTriggerService;
    questTriggers: QuestTriggerService;
    trapTriggers: TrapTriggerService;
    merchantCommerce: CharacterCommerceBindings<Character>;
    // input: GameInput;
    input: ActionInput;
    camera: GameCamera;
    characterRenderer: GameCharacterRenderer;
    ui: GameUI;
    states: GameStateController;
    movement: WorldMovementSystem;

    configureSpells: (
        factory: SpellFactory,
        effectFactory: SpellEffectFactory
    ) => void;

    updateSpells?(
        game: GameContext,
        deltaTime: number
    ): void;

    updateCombat?(
        game: GameContext,
        deltaTime: number
    ): void;

    updateClock(
        game: GameContext,
        deltaTime: number
    ): void;

    initialize?(game: GameContext): void;
}
