import { MapTrigger } from "./MapTrigger";
import { TeleportTrigger } from "./TeleportTrigger";
import { MapTransitionTrigger } from "./MapTransitionTrigger";

import type {
    MapTriggerConfig
} from "./MapTriggerTypes";

export class MapTriggerFactory {

    public create(config: MapTriggerConfig): MapTrigger {

        switch (config.type) {

            case "mapTransition":
                return new MapTransitionTrigger(config);

            case "teleport":
                return new TeleportTrigger(config);
        }
    }

    public createAll(
        configs: readonly MapTriggerConfig[]
    ): MapTrigger[] {

        return configs.map(config =>
            this.create(config)
        );
    }
}