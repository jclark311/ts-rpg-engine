import type { SpellContext } from './SpellContext';
import type { SpellDefinition } from './SpellDefinition';
import type { SpellEffect } from './Effects/SpellEffect';

export class Spell {
    constructor(
        public readonly definition: SpellDefinition,
        private readonly effects: readonly SpellEffect[]
    ) {}

    get id(): string {
        return this.definition.id;
    }

    get name(): string {
        return this.definition.name;
    }

    get manaCost(): number {
        return this.definition.manaCost;
    }

    get cooldown(): number {
        return this.definition.cooldown;
    }

	validate(
        context: SpellContext
    ): string | undefined {
        if (context.targets.length === 0) {
            return "No targets selected";
        }

        if (
            context.targets.some(
                target => !target.isAlive
            )
        ) {
            return "Invalid target";
        }

        return undefined;
    }

    execute(context: SpellContext): void {
        for (const effect of this.effects) {
            effect.apply(context);
        }
    }
}
