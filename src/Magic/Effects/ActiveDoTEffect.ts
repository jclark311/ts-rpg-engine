import type { ActiveStatusEffect } from "./ActiveStatusEffect";
import { Character } from "../../Character/Character";
import type { DoTDamageConfig, DoTStackingPolicy } from "./DoTDamageEffect";

export class ActiveDoTEffect
    implements ActiveStatusEffect {

    private elapsed = 0;
    private nextTick: number;
    private removed = false;

    constructor(
        public readonly id: string,
        public readonly source: Character,

        private readonly target: Character,
        private readonly damagePerTick: number,
        private readonly config: DoTDamageConfig
    ) {
        if (
            !Number.isFinite(config.interval) ||
            config.interval <= 0 ||
            !Number.isFinite(config.duration) ||
            config.duration <= 0
        ) {
            throw new Error("Invalid DoT timing");
        }

        this.nextTick = config.interval;
    }

    get stacking(): DoTStackingPolicy {
        return this.config.stacking;
    }

    get maxStacks(): number {
        return this.config.maxStacks;
    }

    get expired(): boolean {
        return (
            this.removed ||
            !this.target.isAlive ||
            this.elapsed >= this.config.duration
        );
    }

    get remaining(): number {
        return Math.max(
            0,
            this.config.duration - this.elapsed
        );
    }

    update(deltaTime: number): void {
        if (this.expired || deltaTime <= 0) {
            return;
        }

        this.elapsed = Math.min(
            this.elapsed + deltaTime,
            this.config.duration
        );

        while (
            this.nextTick <= this.elapsed &&
            this.target.isAlive &&
            !this.removed
        ) {
            this.tick();

            this.nextTick += this.config.interval;
        }
    }

    private tick(): void {
        this.target.takeDamage(
            this.damagePerTick,
            this.config.element
        );
    }

    refresh(): void {
        this.elapsed = 0;
        this.nextTick = this.config.interval;
    }

    remove(): void {
        this.removed = true;
    }
}