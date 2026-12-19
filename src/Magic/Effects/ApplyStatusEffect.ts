import type { SpellEffect } from "./SpellEffect";
import type { SpellContext } from "../SpellContext";

export class ApplyStatusEffect implements SpellEffect {
    constructor(
        private readonly statusId: string,
        private readonly duration: number
    ) {}

    apply(context: SpellContext): void {
        for (const target of context.targets) {
            target.addStatusEffect(
                this.statusId,
                this.duration
            );
        }
    }
}