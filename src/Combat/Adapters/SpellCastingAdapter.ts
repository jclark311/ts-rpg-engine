import type {
    SpellCastingPort
} from "../SpellCastingPort";
import type { SpellCastRequest } from "../../Magic/SpellCastRequest";
import type { SpellCastResult } from "../../Magic/SpellCastResult";

export class SpellCastingAdapter implements SpellCastingPort {
    constructor(
        private readonly castSpell: (
            request: SpellCastRequest
        ) => SpellCastResult
    ) {}

    public cast(
        request: SpellCastRequest
    ): SpellCastResult {

        return this.castSpell(request);
    }
}