import type { Command } from "./Command";
import type { SpellCastResult } from "../Magic/SpellCastResult";
import { Character } from "../Character/Character";
import type { Vector2 } from "../Graphics/SpriteTypes";

export class CastSpellCommand implements Command<SpellCastResult> {
    constructor(
        private readonly caster: Character,
        private readonly spellId: string,
        private readonly targets: readonly Character[],
        private readonly position?: Vector2
    ) {}

    execute(): SpellCastResult {
        return this.caster.castSpell(
            this.spellId,
            this.targets,
            this.position
        );
    }
}

// const meteorCommand = new CastSpellCommand(
//     mage,
//     "meteor",
//     [goblin]
// );

// const poisonCommand = new CastSpellCommand(
//     mage,
//     "poison",
//     [goblin]
// );

// combatQueue.enqueue(meteorCommand);
// combatQueue.enqueue(poisonCommand);

// You can cast a spell directly:
// mage.castSpell("fireball", [goblin]);

// Or queue it as a command:
// const command = new CastSpellCommand(
//     mage,
//     "fireball",
//     [goblin]
// );

// combatQueue.enqueue(command);

// Or execute it through a generic Invoker:
// export class CommandInvoker {
//     execute<T>(command: Command<T>): T {
//         return command.execute();
//     }
// }