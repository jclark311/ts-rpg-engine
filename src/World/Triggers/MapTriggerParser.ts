import type { MapObject } from "../Tilemap/Objects/MapObject";

import type {
    MapTriggerConfig,
    BaseTriggerConfig,
    TriggerBounds,
    TriggerActivation
} from "./MapTriggerTypes";

export type MapObjectPropertyReader = (
    object: MapObject,
    name: string
) => unknown;

export class MapTriggerParser {

    constructor(
        private readonly tileWidth: number,
        private readonly tileHeight: number,
        private readonly getProperty: MapObjectPropertyReader
    ) {
        if (
            !Number.isFinite(tileWidth) ||
            !Number.isFinite(tileHeight) ||
            tileWidth <= 0 ||
            tileHeight <= 0
        ) {
            throw new Error("Invalid tile dimensions");
        }
    }

    public parseTriggers(
        objects: readonly MapObject[]
    ): MapTriggerConfig[] {

        const triggers: MapTriggerConfig[] = [];
        const ids = new Set<string>();

        for (const object of objects) {

            if (!this.isTrigger(object)) {
                continue;
            }

            const trigger = this.parseTrigger(object);

            if (ids.has(trigger.id)) {
                throw new Error(
                    `Duplicate trigger ID: ${trigger.id}`
                );
            }

            ids.add(trigger.id);
            triggers.push(trigger);
        }

        return triggers;
    }

    public isTrigger(object: MapObject): boolean {

        return (
            object.type === "MapTransition" ||
            object.type === "Teleport"
        );
    }

    public parseTrigger(
        object: MapObject
    ): MapTriggerConfig {

        const name = object.name?.trim();

        if (!name) {
            throw new Error(
                "Every map trigger must have a name"
            );
        }

        const base: BaseTriggerConfig = {
            id: name,
            name,
            bounds: this.parseBounds(object),
            activation: this.parseActivation(object),
            enabled: this.getBoolean(
                object,
                "enabled",
                true
            ),
            playerOnly: this.getBoolean(
                object,
                "playerOnly",
                true
            )
        };

        switch (object.type) {

            case "MapTransition":

                return {
                    ...base,
                    type: "mapTransition",
                    targetMap: this.requireString(
                        object,
                        "targetMap"
                    ),
                    targetEntry: this.requireString(
                        object,
                        "targetEntry"
                    )
                };

            case "Teleport":

                return {
                    ...base,
                    type: "teleport",
                    targetEntry: this.requireString(
                        object,
                        "targetEntry"
                    )
                };

            default:

                throw new Error(
                    `Unknown trigger type: ${object.type}`
                );
        }
    }

    private parseBounds(
        object: MapObject
    ): TriggerBounds {

        const width =
            "width" in object &&
            typeof object.width === "number"
                ? object.width
                : 0;

        const height =
            "height" in object &&
            typeof object.height === "number"
                ? object.height
                : 0;

        const rotation =
            "rotation" in object &&
            typeof object.rotation === "number"
                ? object.rotation
                : 0;

        if (rotation !== 0) {
            throw new Error(
                `Rotated triggers are not supported: ${object.name}`
            );
        }

        if (
            ![object.x, object.y, width, height]
                .every(Number.isFinite) ||
            width < 0 ||
            height < 0
        ) {
            throw new Error(
                `Invalid trigger bounds: ${object.name}`
            );
        }

        const x = Math.floor(
            object.x / this.tileWidth
        );

        const y = Math.floor(
            object.y / this.tileHeight
        );

        const right = Math.ceil(
            (object.x + width) / this.tileWidth
        );

        const bottom = Math.ceil(
            (object.y + height) / this.tileHeight
        );

        return {
            x,
            y,
            width: Math.max(1, right - x),
            height: Math.max(1, bottom - y)
        };
    }

    private parseActivation(
        object: MapObject
    ): TriggerActivation {

        const activation =
            this.getProperty(object, "activation") ?? "enter";

        switch (activation) {

            case "enter":
                return "enter";

            case "interact":
                return "interact";

            default:
                throw new Error(
                    `Invalid activation "${String(activation)}" ` +
                    `on trigger "${object.name}".`
                );
        }
    }

    private requireString(
        object: MapObject,
        name: string
    ): string {

        const value = this.getProperty(object, name);

        if (
            typeof value !== "string" ||
            !value.trim()
        ) {
            throw new Error(
                `Missing property "${name}" on trigger "${object.name}"`
            );
        }

        return value.trim();
    }

    private getBoolean(
        object: MapObject,
        name: string,
        defaultValue: boolean
    ): boolean {

        const value = this.getProperty(object, name);

        if (value === undefined) {
            return defaultValue;
        }

        if (typeof value !== "boolean") {
            throw new Error(
                `Invalid property "${name}" on trigger "${object.name}"`
            );
        }

        return value;
    }
}