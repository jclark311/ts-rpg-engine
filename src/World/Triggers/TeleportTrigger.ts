import { MapTrigger } from "./MapTrigger";

import type {
    TeleportConfig,
    TriggerActor,
    TriggerContext
} from "./MapTriggerTypes";

export class TeleportTrigger
    extends MapTrigger<TeleportConfig> {

    public async execute(
        actor: TriggerActor,
        context: TriggerContext
    ): Promise<void> {

        await context.teleport(
            actor,
            this.config.targetEntry
        );
    }
}