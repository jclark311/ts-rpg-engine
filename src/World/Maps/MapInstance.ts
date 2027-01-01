import { Character } from "../../Character/Character";
import { Tilemap } from "../Tilemap/Tilemap";
import type { TilemapConfig } from "../../Config/TilemapConfig";

export class MapInstance {

    private readonly characterIds =
        new Set<string>();

    private readonly flags =
        new Map<string, boolean>();

    private readonly completedInteractions =
        new Set<string>();

    charactersInitialized = false;

    constructor(
        readonly config: TilemapConfig,
        readonly map: Tilemap
    ) {}

    get id(): string {
        return this.config.id;
    }

    addCharacter(character: Character): void {

        this.characterIds.add(character.id);
    }

    removeCharacter(id: string): void {

        this.characterIds.delete(id);
    }

    getCharacterIds(): string[] {

        return [...this.characterIds];
    }

    setFlag(
        flag: string,
        value: boolean = true
    ): void {

        this.flags.set(flag, value);
    }

    hasFlag(flag: string): boolean {

        return this.flags.get(flag) === true;
    }

    completeInteraction(id: string): void {

        this.completedInteractions.add(id);
    }

    isInteractionCompleted(id: string): boolean {

        return this.completedInteractions.has(id);
    }
}