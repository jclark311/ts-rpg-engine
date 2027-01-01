import type { TileInteraction, TileTrigger } from "./TileInteraction";
import type { Vector2 } from "../../Graphics/SpriteTypes";
import type { TileInteractionContext } from "./TileInteractionContext";
import { GridMath } from "../Spatial/GridMath";
import type { Combatant } from "../../Combat/Combatant";

export class TileInteractionSystem<T extends Combatant> {
    private readonly interactions = new Map<string, TileInteraction<T>[]>();
    private readonly consumed = new Set<string>();
    private readonly running = new Set<string>();

    constructor(
        private readonly createContext: (
            entity: T,
            position: Vector2
        ) => TileInteractionContext<T>
    ) {}


    // ==================================================
    // Register interaction
    // ==================================================
    public register(
        interaction: TileInteraction<T>
    ): void {
        const key = GridMath.key(interaction.position);
        const interactions = this.interactions.get(key) ?? [];

        interactions.push(interaction);
        this.interactions.set(
            key,
            interactions
        );
    }


    // ==================================================
    // Trigger interactions
    // ==================================================
    public async trigger(
        entity: T,
        position: Vector2,
        trigger: TileTrigger
    ): Promise<void> {
        const interactions = this.interactions.get(
            GridMath.key(position)
        ) ?? [];

        for (const interaction of interactions) {
            if (interaction.trigger !== trigger) {
                continue;
            }

            if (
                this.consumed.has(interaction.id) ||
                this.running.has(interaction.id)
            ) {
                continue;
            }

            this.running.add(interaction.id);

            try {
                const context = this.createContext(
                    entity,
                    position
                );

                context.events.publish("tile:interact", {
                    mapId: context.map.id,
                    entityId: entity.id,
                    interactionId: interaction.id,
                    position: { ...position }
                });

                await interaction.action.execute(
                    context
                );

                if (interaction.once) {
                    this.consumed.add(interaction.id);
                }

            } finally {
                this.running.delete(interaction.id);
            }
        }
    }
}
