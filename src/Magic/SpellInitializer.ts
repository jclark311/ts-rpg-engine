import type { CharacterInitializer, CharacterInitializationContext } from "../Character/CharacterInitializer";
import { Character } from "../Character/Character";
import type { CharacterCreationRequest } from "../Character/CharacterCreationRequest";

export class SpellInitializer
    implements CharacterInitializer {

    public initialize(
        character: Character,
        request: CharacterCreationRequest,
        context: CharacterInitializationContext

    ): void {
        const spellIds = new Set(request.spells);

        for (const spellId of spellIds) {
            const spell =
                context.spellFactory.createSpell(
                    spellId
                );

            character.learnSpell(spell);
        }
    }
}