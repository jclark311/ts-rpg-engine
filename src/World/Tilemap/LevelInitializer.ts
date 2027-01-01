import { Character } from "../../Character/Character";
import type { CharacterInitializer } from "../../Character/CharacterInitializer";
import type { CharacterCreationRequest } from "../../Character/CharacterCreationRequest";
import type { CharacterInitializationContext } from "../../Character/CharacterInitializer";

export class LevelInitializer
    implements CharacterInitializer {

    constructor(
        private readonly setLevel: (
            character: Character,
            level: number
        ) => void
    ) {}

    public initialize(
        character: Character,
        request: CharacterCreationRequest,
        _context: CharacterInitializationContext
    ): void {
        this.setLevel(
            character,
            request.level
        );
    }
}