import type { Vector2 } from "../../Graphics/SpriteTypes";
import type { Action } from "../../utils/Types";
import type { TileInteractionContext } from "./TileInteractionContext";
import type { Combatant } from "../../Combat/Combatant";

export type TileTrigger =
    | "enter"
    | "exit"
    | "interact";

export interface TileInteraction<T extends Combatant> {
    id: string;
    position: Vector2;
    trigger: TileTrigger;
    action: Action<TileInteractionContext<T>>;
    once?: boolean;
}
