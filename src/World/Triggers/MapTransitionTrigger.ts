import { MapTrigger } from "./MapTrigger";

import type {
    MapTransitionConfig,
    TriggerActor,
    TriggerContext
} from "./MapTriggerTypes";

export class MapTransitionTrigger extends MapTrigger<MapTransitionConfig> {
    public async execute(
        actor: TriggerActor,
        context: TriggerContext
    ): Promise<void> {
        await context.transition(
            actor,
            this.config.targetMap,
            this.config.targetEntry
        );
    }
}