import { Character } from "./Character";

import type {
    MapCharacterConfig
} from "./MapCharacterConfig";

import type {
    CharacterCreationService
} from "../Config/CharacterServices";


export class DeferredCharacterCreationService implements CharacterCreationService {
    private service?: CharacterCreationService;

    public initialize(
        service: CharacterCreationService
    ): void {
        if (this.service) {
            throw new Error(
                "Character creation service " +
                "has already been initialized."
            );
        }

        this.service = service;
    }

    public createCharacter(
        config: MapCharacterConfig
    ): Character {
        if (!this.service) {
            throw new Error(
                "Character creation service " +
                "has not been initialized."
            );
        }

        return this.service.createCharacter(
            config
        );
    }
}