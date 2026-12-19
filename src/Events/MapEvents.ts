export interface MapEvents {
    "map:changing": {
        fromMapId: string;
        toMapId: string;
        spawnPoint: string;
    };

    "map:changed": {
        fromMapId: string;
        toMapId: string;
        playerId: string;
        position: {
            x: number;
            y: number;
        };
    };
}