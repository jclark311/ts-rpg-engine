import type { TiledProperty } from "./TiledTypes";

export class TiledProperties {
    private readonly values = new Map<string, unknown>();

    constructor(properties: TiledProperty[] = []) {
        for (const property of properties) {
            this.values.set(property.name, property.value);
        }
    }

    public has(name: string): boolean {
        return this.values.has(name);
    }

    public getString(name: string, fallback = ""): string {
        const value = this.values.get(name);

        return typeof value === "string"
            ? value
            : fallback;
    }

    public getNumber(name: string, fallback = 0): number {
        const value = this.values.get(name);

        return typeof value === "number"
            ? value
            : fallback;
    }

    public getBoolean(name: string, fallback = false): boolean {
        const value = this.values.get(name);

        return typeof value === "boolean"
            ? value
            : fallback;
    }

    public toObject(): Record<string, unknown> {
        return Object.fromEntries(this.values);
    }
}