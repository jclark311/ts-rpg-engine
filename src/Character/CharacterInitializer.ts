import type { Character } from "./Character";

import type {
    CharacterCreationRequest
} from "./CharacterCreationRequest";
import { SpellFactory } from "../Magic/Factories/SpellFactory";
// import type {
//     SpellFactory
// } from "../Magic/SpellFactory";

export interface CharacterInitializationContext {
    readonly spellFactory: SpellFactory;
}

export interface CharacterInitializer {
    initialize(
        character: Character,
        request: CharacterCreationRequest,
        context: CharacterInitializationContext
    ): void;
}

export class CompositeCharacterInitializer
    implements CharacterInitializer {

    private readonly initializers:
        CharacterInitializer[];

    constructor(

        initializers: readonly CharacterInitializer[] = []

    ) {

        this.initializers = [...initializers];
    }

    public add(
        initializer: CharacterInitializer
    ): this {

        this.initializers.push(initializer);

        return this;
    }

    public initialize(

        character: Character,

        request: CharacterCreationRequest,

        context: CharacterInitializationContext

    ): void {

        for (const initializer of this.initializers) {

            initializer.initialize(

                character,

                request,

                context
            );
        }
    }
}