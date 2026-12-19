// import type { SpellConfig } from "../SpellConfig";
import { Spell } from "../Spell";
import { SpellEffectFactory } from "./SpellEffectFactory";
import type { SpellCreator } from "./Creators/SpellCreator";
import type { SpellConfigMap, SpellType, SpellConfig, ConfigFor } from "../SpellConfigMap";

type SpellCreatorRegistry = {
    [T in SpellType]?:
        SpellCreator<ConfigFor<T>>;
};

export class SpellFactory {
    private readonly definitions =
        new Map<string, SpellConfig>();

    private readonly cache =
        new Map<string, Spell>();

    private readonly creators: SpellCreatorRegistry = {};

    constructor(configs: readonly SpellConfig[]) {
        for (const config of configs) {
            this.definitions.set(config.id, config);
        }
    }

    register<T extends SpellType>(
        type: T,
        creator: NonNullable<SpellCreatorRegistry[T]>
    ): this {
        this.creators[type] = creator;

        return this;
    }

    createSpell(spellId: string): Spell {
        const cached = this.cache.get(spellId);

        if (cached) {
            return cached;
        }

        const config = this.definitions.get(spellId);

        if (!config) {
            throw new Error(
                `Unknown spell: ${spellId}`
            );
        }

        const spell = this.createFromConfig(config);

        this.cache.set(spellId, spell);

        return spell;
    }

    private createFromConfig<T extends SpellType>(
        config: SpellConfigMap[T] & { type: T }
    ): Spell {
        const creator = this.creators[config.type];

        if (!creator) {
            throw new Error(
                `No creator registered for ${config.type}`
            );
        }

        return creator.create(config);
    }
}

// export class SpellFactory {
//     private readonly definitions =
//         new Map<string, SpellConfig>();

//     private readonly cache =
//         new Map<string, Spell>();

//     constructor(
//         configs: readonly SpellConfig[],
//         private readonly effectFactory =
//             new SpellEffectFactory()
//     ) {
//         for (const config of configs) {
//             this.definitions.set(config.id, config);
//         }
//     }

//     createSpell(spellId: string): Spell {
//         const cached = this.cache.get(spellId);

//         if (cached) {
//             return cached;
//         }

//         const config = this.definitions.get(spellId);

//         if (!config) {
//             throw new Error(`Unknown spell: ${spellId}`);
//         }

//         const effects = config.effects.map(
//             effect => this.effectFactory.create(effect)
//         );

//         const spell = new Spell(config, effects);

//         this.cache.set(spellId, spell);

//         return spell;
//     }
// }

// const fireball = spellFactory.createSpell("fireball");

// mage.learnSpell(fireball);
// enemyMage.learnSpell(fireball);