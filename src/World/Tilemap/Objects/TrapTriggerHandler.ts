import type { MapObject } from "./MapObject";
import type { MapTriggerHandler } from "../../Triggers/MapTriggerSystem";
import {
    TriggerProperties
} from "./TriggerProperties";

export interface TrapTriggerRequest {
    trapId: string;
    damage: number;
    damageType: string;
    statusEffectId?: string;
    duration: number;
    eventId?: string;
}

export interface TrapTriggerService {
    activate(
        request: TrapTriggerRequest,
        object: MapObject
    ): void | boolean | Promise<void | boolean>;
}

export class TrapTriggerHandler implements MapTriggerHandler {
    public readonly defaultActivation = "enter" as const;

    constructor(
        private readonly service: TrapTriggerService
    ) {}

    public execute(
        object: MapObject
    ): void | boolean | Promise<void | boolean> {

        const properties =
            new TriggerProperties(object);

        const damage = properties.number(
            "damage",
            0
        );

        const duration = properties.number(
            "duration",
            0
        );

        if (damage < 0 || duration < 0) {
            throw new Error(
                `Trap "${object.name}": ` +
                `damage and duration cannot be negative.`
            );
        }

        return this.service.activate({

            trapId:
                properties.string(
                    "trapId",
                    object.name
                ),

            damage,

            damageType:
                properties.string(
                    "damageType",
                    "physical"
                ),

            statusEffectId:
                properties.optionalString(
                    "statusEffectId"
                ),

            duration,

            eventId:
                properties.optionalString(
                    "eventId"
                )

        }, object);
    }
}