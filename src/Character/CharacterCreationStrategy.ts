import { Character } from "./Character";
import type { CharacterCreationRequest } from "./CharacterCreationRequest";
import { SpellCastingSystem } from "../Magic/Systems/SpellCastingSystem";
// import type {
//     SpellCastingSystem
// } from "../Magic/SpellCastingSystem";

export interface CharacterCreationContext {
    readonly spellCastingSystem: SpellCastingSystem;
}

export interface CharacterCreationStrategy {
    create(
        request: CharacterCreationRequest,
        context: CharacterCreationContext
    ): Character;
}

export type CharacterConstructor = (
    request: CharacterCreationRequest,
    context: CharacterCreationContext
) => Character;


export class DefaultCharacterCreationStrategy
    implements CharacterCreationStrategy {

    constructor(
        private readonly constructorFunction:
            CharacterConstructor

    ) {}

    public create(
        request: CharacterCreationRequest,
        context: CharacterCreationContext
    ): Character {

        return this.constructorFunction(
            request,
            context
        );
    }
}