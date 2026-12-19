import type { ActiveStatusEffect } from "../Effects/ActiveStatusEffect";

export class StatusEffectSystem {
    private effects: ActiveStatusEffect[] = [];

    add(effect: ActiveStatusEffect): void {
        this.removeExpired();

        const existing = this.effects.filter(
            current =>
                current.id === effect.id &&
                current.source === effect.source
        );

        if (existing.length === 0) {
            this.effects.push(effect);
            return;
        }

        switch (effect.stacking) {
            case "ignore":
                return;

            case "refresh":
                existing.forEach(
                    current => current.refresh()
                );
                return;

            case "replace":
                existing.forEach(
                    current => current.remove()
                );

                this.removeExpired();
                this.effects.push(effect);
                return;

            case "stack":
                if (existing.length < effect.maxStacks) {
                    this.effects.push(effect);
                }
                return;
        }
    }

    update(deltaTime: number): void {
        for (const effect of [...this.effects]) {
            effect.update(deltaTime);
        }

        this.removeExpired();
    }

    remove(id: string): void {
        for (const effect of this.effects) {
            if (effect.id === id) {
                effect.remove();
            }
        }

        this.removeExpired();
    }

    has(id: string): boolean {
        return this.effects.some(
            effect =>
                effect.id === id &&
                !effect.expired
        );
    }

    getAll(): readonly ActiveStatusEffect[] {
        return this.effects.filter(
            effect => !effect.expired
        );
    }

    private removeExpired(): void {
        this.effects = this.effects.filter(
            effect => !effect.expired
        );
    }
}