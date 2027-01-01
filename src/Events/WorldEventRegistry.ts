import type { MapObject } from "../World/Tilemap/Objects/MapObject";

export interface WorldEventContext {
    readonly eventId: string;
    readonly trigger: MapObject;
    readonly properties: Readonly<Record<string, unknown>>;
}

export interface WorldEventCommand {
    execute(
        context: WorldEventContext
    ): void | boolean | Promise<void | boolean>;
}

export class WorldEventRegistry {
    private readonly commands = new Map<string, WorldEventCommand>();

    public register(
        id: string,
        command: WorldEventCommand
    ): void {

        if (this.commands.has(id)) {
            throw new Error(
                `World event already registered: ${id}`
            );
        }

        this.commands.set(id, command);
    }

    public unregister(id: string): void {
        this.commands.delete(id);
    }

    public has(id: string): boolean {
        return this.commands.has(id);
    }

    public async execute(
        id: string,
        trigger: MapObject
    ): Promise<void | boolean> {

        const command = this.commands.get(id);

        if (!command) {
            throw new Error(
                `Unknown world event: ${id}`
            );
        }

        return command.execute({
            eventId: id,
            trigger,
            properties: trigger.properties
        });
    }
}