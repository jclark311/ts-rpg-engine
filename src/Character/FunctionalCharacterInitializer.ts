import { Character } from "./Character";
import type { CharacterCreationRequest } from "./CharacterCreationRequest";
import type { CharacterInitializationContext, CharacterInitializer } from "./CharacterInitializer";

export type CharacterInitializationFunction = (
    character: Character,
    request: CharacterCreationRequest,
    context: CharacterInitializationContext
) => void;


export class FunctionalCharacterInitializer
    implements CharacterInitializer {

    constructor(
        private readonly callback:
            CharacterInitializationFunction

    ) {}

    public initialize(
        character: Character,
        request: CharacterCreationRequest,
        context: CharacterInitializationContext
    ): void {

        this.callback(
            character,
            request,
            context
        );
    }
}