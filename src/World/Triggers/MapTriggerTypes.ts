export interface TilePosition {
    x: number;
    y: number;
}

export interface TriggerBounds {
    x: number;
    y: number;
    width: number;
    height: number;
}

export type TriggerActivation =
    | "enter"
    | "interact";

export interface MapEntryPoint {
    id: string;
    position: TilePosition;
}

export interface BaseTriggerConfig {
    id: string;
    name: string;
    bounds: TriggerBounds;
    activation: TriggerActivation;
    enabled: boolean;
    playerOnly: boolean;
}

export interface MapTransitionConfig
    extends BaseTriggerConfig {

    type: "mapTransition";
    targetMap: string;
    targetEntry: string;
}

export interface TeleportConfig
    extends BaseTriggerConfig {

    type: "teleport";
    targetEntry: string;
}

export type MapTriggerConfig =
    | MapTransitionConfig
    | TeleportConfig;

export interface TriggerActor {
    id: string;
    isPlayer: boolean;
    position: TilePosition;
}

export interface TriggerContext {
    transition(
        actor: TriggerActor,
        mapId: string,
        entryId: string
    ): Promise<void>;

    teleport(
        actor: TriggerActor,
        entryId: string
    ): Promise<void>;
}