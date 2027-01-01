import type {
    MapTriggerConfig,
    TriggerActor,
    TriggerContext,
    TilePosition,
    TriggerActivation
} from "./MapTriggerTypes";

export abstract class MapTrigger<
    T extends MapTriggerConfig = MapTriggerConfig
> {

    private enabled: boolean;

    constructor(
        protected readonly config: T
    ) {
        this.enabled = config.enabled;
    }

    public get id(): string {
        return this.config.id;
    }

    public get name(): string {
        return this.config.name;
    }

    public get activation(): TriggerActivation {
        return this.config.activation;
    }

    public get isEnabled(): boolean {
        return this.enabled;
    }

    public setEnabled(enabled: boolean): void {
        this.enabled = enabled;
    }

    public contains(position: TilePosition): boolean {

        const { x, y, width, height } =
            this.config.bounds;

        return (
            position.x >= x &&
            position.x < x + width &&
            position.y >= y &&
            position.y < y + height
        );
    }

    public canActivate(actor: TriggerActor): boolean {

        return (
            this.enabled &&
            (!this.config.playerOnly || actor.isPlayer) &&
            this.contains(actor.position)
        );
    }

    public abstract execute(
        actor: TriggerActor,
        context: TriggerContext
    ): Promise<void>;
}