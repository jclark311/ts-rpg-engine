import { GameEventBus } from "../../Core/GameEventBus";
import { GameClock } from "../../Core/GameClock";
import { Character } from "../../Character/Character";
import type { SpellCastResult } from "../SpellCastResult";
import type { SpellContext } from "../SpellContext";
import type { SpellTargetingSystem } from "./SpellTargetingSystem";
import type { Vector2 } from "../../Graphics/SpriteTypes";
import type { SpellTargetingProvider } from "../../World/Targeting/SpellTargetingProvider";

export class SpellCastingSystem {
    constructor(
        private readonly events: GameEventBus,
        private readonly targeting: SpellTargetingProvider<Character>,
        // private readonly targeting: SpellTargetingSystem,
        private readonly clock: GameClock
    ) {}

    cast(
        caster: Character,
        spellId: string,
        targets: readonly Character[] = [],
        position?: Vector2
    ): SpellCastResult {
        const spell = caster.spellBook.get(spellId);

        if (!spell) {
            return this.failure("Spell not learned");
        }

        if (!caster.isAlive) {
            return this.failure("Caster is dead");
        }

        if (caster.isSilenced) {
            return this.failure("Caster is silenced");
        }

        if (caster.spellBook.isOnCooldown(spellId)) {
            return this.failure("Spell is on cooldown");
        }

        if (caster.mana < spell.manaCost) {
            return this.failure("Insufficient mana");
        }

        if (targets.length === 0) {
            return this.failure("No targets selected");
        }

        const context: SpellContext = {
            caster,
            targets: [...targets],
            position,
            timestamp: this.clock.time,
            targeting: this.targeting
        };

        // Spell validation
        const error = spell.validate(context);

        if (error) {
            return this.failure(error);
        }

        caster.consumeMana(spell.manaCost);

        caster.spellBook.startCooldown(spell);

        spell.execute(context);

        // Record only after the spell executes.
        caster.spellHistory.record(
            spell.id,
            context.timestamp
        );

        this.events.publish("spell:cast", {
            spell,
            caster,
            targets: context.targets
        });

        return {
            success: true,
            spell
        };
    }

    private failure(reason: string): SpellCastResult {
        return {
            success: false,
            reason
        };
    }
}


// Example Usage:
// import spellConfigs from "./data/spells.json";

// const events = new GameEventBus();

// const castingSystem = new SpellCastingSystem(events);

// const spellFactory = new SpellFactory(
//     spellConfigs as SpellConfig[]
// );

// const mage = new Character("Mage", castingSystem);
// const cleric = new Character("Cleric", castingSystem);
// const goblin = new Character("Goblin", castingSystem);

// mage.learnSpell(
//     spellFactory.createSpell("fireball")
// );

// cleric.learnSpell(
//     spellFactory.createSpell("heal")
// );

// mage.castSpell("fireball", [goblin]);

// cleric.castSpell("heal", [mage]);

// // Fails because Fireball is on cooldown.
// const result = mage.castSpell("fireball", [goblin]);

// if (!result.success) {
//     console.log(result.reason);
// }

// // Advance game time by three seconds.
// mage.update(3);

// // Fireball is available again.
// mage.castSpell("fireball", [goblin]);