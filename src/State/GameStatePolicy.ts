export interface GameStatePolicy {

    readonly allowsWorldUpdate: boolean;

    readonly allowsCombatUpdate: boolean;
}

export class ExplorationPolicy
    implements GameStatePolicy {

    public readonly allowsWorldUpdate = true;

    public readonly allowsCombatUpdate = true;
}

export class CombatPolicy
    implements GameStatePolicy {

    public readonly allowsWorldUpdate = false;

    public readonly allowsCombatUpdate = true;
}

export class MenuPolicy
    implements GameStatePolicy {

    public readonly allowsWorldUpdate = false;

    public readonly allowsCombatUpdate = false;
}

export class DialoguePolicy extends MenuPolicy {}

export class InventoryPolicy extends MenuPolicy {}

export class PausePolicy extends MenuPolicy {}