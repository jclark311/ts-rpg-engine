import type { MapObject } from "./MapObject";

export class TriggerProperties {
    constructor(
        private readonly object: MapObject
    ) {}

    public string(
        name: string,
        fallback?: string
    ): string {

        const value =
            this.object.properties[name] ?? fallback;

        if (
            typeof value !== "string" ||
            !value.trim()
        ) {
            throw this.invalid(name, "string");
        }

        return value.trim();
    }

    public number(
        name: string,
        fallback?: number
    ): number {

        const value =
            this.object.properties[name] ?? fallback;

        if (
            typeof value !== "number" ||
            !Number.isFinite(value)
        ) {
            throw this.invalid(name, "number");
        }

        return value;
    }

    public boolean(
        name: string,
        fallback = false
    ): boolean {

        const value =
            this.object.properties[name] ?? fallback;

        if (typeof value !== "boolean") {
            throw this.invalid(name, "boolean");
        }

        return value;
    }

    public optionalString(
        name: string
    ): string | undefined {

        const value = this.object.properties[name];

        if (value === undefined) {
            return undefined;
        }

        return this.string(name);
    }

    private invalid(
        name: string,
        expected: string
    ): Error {

        return new Error(
            `Trigger "${this.object.name}": ` +
            `property "${name}" must be a ${expected}.`
        );
    }
}