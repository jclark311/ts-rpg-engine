import type { MapObject } from "./MapObject";
import type { MapTriggerHandler } from "../../Triggers/MapTriggerSystem";
import { TriggerProperties } from "./TriggerProperties";

export interface DialogueTriggerRequest {
    dialogueId: string;
    speakerId?: string;
    startNode?: string;
}

export interface DialogueTriggerService {
    start(
        request: DialogueTriggerRequest
    ): void | boolean | Promise<void | boolean>;
}

export class DialogueTriggerHandler implements MapTriggerHandler {
    public readonly defaultActivation = "interact" as const;

    constructor(
        private readonly service: DialogueTriggerService
    ) {}

    public execute(
        object: MapObject
    ): void | boolean | Promise<void | boolean> {
        const properties = new TriggerProperties(object);

        return this.service.start({
            dialogueId: properties.string("dialogueId"),
            speakerId: properties.optionalString("speakerId"),
            startNode: properties.optionalString("startNode")
        });
    }
}