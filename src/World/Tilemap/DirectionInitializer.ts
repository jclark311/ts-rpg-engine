import { Character } from "../../Character/Character";
import type { CharacterInitializer } from "../../Character/CharacterInitializer";
import type { CharacterDirection } from "../../Character/MapCharacterConfig";
import type { CharacterCreationRequest } from "../../Character/CharacterCreationRequest";
import type { CharacterInitializationContext } from "../../Character/CharacterInitializer";

export class DirectionInitializer
    implements CharacterInitializer {

    constructor(
        private readonly setDirection: (
            character: Character,
            direction: CharacterDirection
        ) => void

    ) {}

    public initialize(
        character: Character,
        request: CharacterCreationRequest,
        _context: CharacterInitializationContext
    ): void {

        this.setDirection(
            character,
            request.direction
        );
    }
}