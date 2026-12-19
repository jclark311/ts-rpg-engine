import { Spell } from "./Spell";

export class SpellBook {
    private readonly spells = new Map<string, Spell>();
    private readonly cooldowns = new Map<string, number>();

    learn(spell: Spell): void {
        this.spells.set(spell.id, spell);
    }

    forget(spellId: string): void {
        this.spells.delete(spellId);
        this.cooldowns.delete(spellId);
    }

    has(spellId: string): boolean {
        return this.spells.has(spellId);
    }

    get(spellId: string): Spell | undefined {
        return this.spells.get(spellId);
    }

    getAll(): Spell[] {
        return [...this.spells.values()];
    }

    isOnCooldown(spellId: string): boolean {
        return this.getCooldown(spellId) > 0;
    }

    getCooldown(spellId: string): number {
        return this.cooldowns.get(spellId) ?? 0;
    }

    startCooldown(spell: Spell): void {
        this.cooldowns.set(spell.id, spell.cooldown);
    }

    update(deltaTime: number): void {
        for (const [id, remaining] of this.cooldowns) {
            const cooldown = Math.max(
                0,
                remaining - deltaTime
            );

            if (cooldown === 0) {
                this.cooldowns.delete(id);
            } else {
                this.cooldowns.set(id, cooldown);
            }
        }
    }
}