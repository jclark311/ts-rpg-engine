import type { Character } from "./Character";

import type {
    CharacterCreationRequest
} from "./CharacterCreationRequest";

import type {
    CharacterCreationStrategy,
    CharacterCreationContext
} from "./CharacterCreationStrategy";

export class EnemyCreationStrategy
    implements CharacterCreationStrategy {

    constructor(

        private readonly baseStrategy:
            CharacterCreationStrategy,

        private readonly configureEnemy: (

            character: Character,

            request: CharacterCreationRequest

        ) => void

    ) {}

    public create(

        request: CharacterCreationRequest,

        context: CharacterCreationContext

    ): Character {

        const enemy = this.baseStrategy.create(
            request,
            context
        );

        this.configureEnemy(
            enemy,
            request
        );

        return enemy;
    }
}

// Register it with the provider:
// characterProvider.registerStrategy(

//     Faction.Enemy,

//     new EnemyCreationStrategy(

//         defaultStrategy,

//         (enemy, request) => {

//             // Attach enemy-specific components.

//             // Behavior tree
//             // GOAP agent
//             // Combat AI
//             // Loot table
//             // Patrol behavior
//         }
//     )
// );