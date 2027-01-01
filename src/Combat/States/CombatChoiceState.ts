import type { CombatAction } from "../Actions/CombatAction";
import { CombatActionFactory } from "../CombatActionFactory";

export class CombatChoiceState {
    constructor(
        private readonly actions: CombatActionFactory,
        private readonly onSelected:
            (action: CombatAction) => void
    ) {}

    public selectAttack(): void {

        this.onSelected(
            this.actions.attack()
        );
    }

    public selectSpell(spellId: string): void {

        this.onSelected(
            this.actions.spell(spellId)
        );
    }

    public selectAbility(action: CombatAction): void {

        this.onSelected(action);
    }
}