export interface GameConfig {
    viewportWidth: number;
    viewportHeight: number;

    targetFPS: number;
    maxDeltaTime: number;

    initialMapId: string;
    playerId: string;

    backgroundColor: string;
    debug: boolean;
}

export const DefaultGameConfig: GameConfig = {
    viewportWidth: 800,
    viewportHeight: 600,

    targetFPS: 60,
    maxDeltaTime: 0.1,

    initialMapId: "world",
    playerId: "player",

    backgroundColor: "#000000",
    debug: false
};

// export interface GameConfig {
//     readonly mapUrl: string;
//     readonly tileDefinitionsUrl: string;
//     readonly tilesetUrl?: string;

//     readonly viewportWidth: number;
//     readonly viewportHeight: number;

//     readonly movementInterval: number;
// }