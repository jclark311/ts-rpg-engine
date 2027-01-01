import type { Combatant } from "../Combat/Combatant";
import type { CombatResult } from "../Combat/CombatResult";

export interface CombatEvents {

    "combat:started": {
        combatants: readonly Combatant[];
    };

    "combat:ended": {
        winningTeam: string | null;
    };

    "combat:turn-started": {
        actor: Combatant;
        round: number;
    };

    "combat:turn-ended": {
        actor: Combatant;
        round: number;
    };

    "combat:action-started": {
        actionId: string;
        actor: Combatant;
    };

    "combat:action-completed": {
        actor: Combatant;
        result: CombatResult;
    };

    "combat:damage": {
        source: Combatant;
        target: Combatant;
        amount: number;
        critical: boolean;
    };

    "combat:character-defeated": {
        character: Combatant;
    };
}

export interface CombatEventPublisher {
    publish<K extends keyof CombatEvents>(
        type: K,
        payload: CombatEvents[K]
    ): void;
}