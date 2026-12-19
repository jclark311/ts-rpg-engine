export interface GameConfig {
    readonly mapUrl: string;
    readonly tileDefinitionsUrl: string;
    readonly tilesetUrl?: string;

    readonly viewportWidth: number;
    readonly viewportHeight: number;

    readonly movementInterval: number;
}