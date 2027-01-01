import type { TileLayerConfig } from "../World/Tilemap/TileLayer";
import type { Vector2 } from "../Graphics/SpriteTypes";

export interface TilemapConfig {
    id: string;
    mapUrl: string;
}

// export interface TilemapConfig {
//     id: string;
//     width: number;
//     height: number;
//     tileSize: number;

//     layers: TileLayerConfig[];

//     spawnPoints: Record<string, Vector2>;
// }