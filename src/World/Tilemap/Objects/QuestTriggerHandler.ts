import type { MapObject } from "./MapObject";
import type { MapTriggerHandler } from "../../Triggers/MapTriggerSystem";

import {
    TriggerProperties
} from "./TriggerProperties";

export type QuestTriggerAction =
    | "start"
    | "advance"
    | "complete"
    | "fail";

export interface QuestTriggerRequest {
    questId: string;
    action: QuestTriggerAction;
    objectiveId?: string;
    amount: number;
}

export interface QuestTriggerService {
    execute(
        request: QuestTriggerRequest
    ): void | boolean | Promise<void | boolean>;
}

export class QuestTriggerHandler implements MapTriggerHandler {
    public readonly defaultActivation = "interact" as const;

    constructor(
        private readonly service: QuestTriggerService
    ) {}

    public execute(
        object: MapObject
    ): void | boolean | Promise<void | boolean> {

        const properties =
            new TriggerProperties(object);

        const action = this.parseAction(
            properties.string("action", "start")
        );

        const objectiveId =
            properties.optionalString("objectiveId");

        if (action === "advance" && !objectiveId) {

            throw new Error(
                `Quest trigger "${object.name}" ` +
                `requires an objectiveId.`
            );
        }

        const amount = properties.number(
            "amount",
            1
        );

        if (!Number.isInteger(amount) || amount <= 0) {
            throw new Error(
                "Quest amount must be a positive integer."
            );
        }

        return this.service.execute({

            questId:
                properties.string("questId"),

            action,

            objectiveId,

            amount
        });
    }

    private parseAction(
        value: string
    ): QuestTriggerAction {

        switch (value) {

            case "start":
                return "start";

            case "advance":
                return "advance";

            case "complete":
                return "complete";

            case "fail":
                return "fail";

            default:
                throw new Error(
                    `Unknown quest action: ${value}`
                );
        }
    }
}