export type SpawnDirection =
    | "up"
    | "down"
    | "left"
    | "right";

export interface MapCharacterSpawn {
    id: string;
    characterId: string;

    position: {
        x: number;
        y: number;
    };

    direction: SpawnDirection;
}