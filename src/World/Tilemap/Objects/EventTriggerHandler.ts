import type { MapObject } from "./MapObject";
import type { MapTriggerHandler } from "../../Triggers/MapTriggerSystem";
// import type {
//     MapTriggerHandler
// } from "./MapTriggerSystem";

import {
    TriggerProperties
} from "./TriggerProperties";

import type {
    WorldEventRegistry
} from "../../../Events/WorldEventRegistry";

export class EventTriggerHandler
    implements MapTriggerHandler {

    public readonly defaultActivation =
        "enter" as const;

    constructor(
        private readonly events: WorldEventRegistry
    ) {}

    public async execute(
        object: MapObject
    ): Promise<void | boolean> {

        const properties =
            new TriggerProperties(object);

        const eventId = properties.string(
            "eventId"
        );

        return this.events.execute(
            eventId,
            object
        );
    }
}