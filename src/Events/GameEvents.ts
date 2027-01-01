import type { SpellEvents } from "./SpellEvents";
import type { MapEvents } from "./MapEvents";
import type { TilemapEvents } from "./TilemapEvents";
import type { CombatEvents } from "./CombatEvents";

export interface GameEvents extends SpellEvents, TilemapEvents, CombatEvents, MapEvents { 
    // 'combat:damage': {
    //     target: string; 
    //     amount: number
    // }; 
    // 'combat:heal': {
    //     target: string; 
    //     amount: number
    // }; 
}


