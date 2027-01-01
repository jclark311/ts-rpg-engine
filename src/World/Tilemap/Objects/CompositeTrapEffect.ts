import type { TrapTriggerRequest } from "./TrapTriggerHandler";

export interface TrapEffectContext {
    request: TrapTriggerRequest;
}

export interface TrapEffect {
    execute(
        context: TrapEffectContext
    ): void | Promise<void>;
}

export class CompositeTrapEffect implements TrapEffect {
    constructor(
        private readonly effects:
            readonly TrapEffect[]
    ) {}

    public async execute(
        context: TrapEffectContext
    ): Promise<void> {
        for (const effect of this.effects) {
            await effect.execute(context);
        }
    }
}

// This makes it possible to combine effects such as:
// const poisonSpikeEffects = new CompositeTrapEffect([
//     physicalDamageEffect,
//     poisonStatusEffect,
//     trapSoundEffect
// ]);