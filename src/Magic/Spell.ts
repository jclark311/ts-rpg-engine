import { Character } from "../Character/Character";
import { GameEventBus } from "../Core/GameEventBus";
import {
  type Operation,
  Sequence,
  Parallel,
  Weighted,
} from "../Patterns/Combinator";

export type EffectConfig =
  | { type: "damage" | "heal"; amount: number }
  | { type: "sequence" | "parallel"; effects: EffectConfig[] }
  | { type: "weighted"; effects: { weight: number; effect: EffectConfig }[] };

export interface SpellConfig {
  id: string;
  manaCost: number;
  range: number;
  radius?: number;
  target: "enemy" | "ally";
  effect: EffectConfig;
}

export interface SpellContext {
  caster: Character;
  targets: Character[];
  events: GameEventBus;
}

class AmountEffect implements Operation<SpellContext> {
  constructor(
    private type: "damage" | "heal",
    private amount: number,
  ) {
    if (!Number.isFinite(amount) || amount < 0)
      throw Error("Invalid effect amount");
  }
  async run(c: SpellContext) {
    for (const target of c.targets) {
      const amount =
        this.type === "damage"
          ? target.damage(this.amount)
          : target.heal(this.amount);
      if (amount)
        c.events.emit(
          this.type === "damage" ? "combat:damage" : "combat:heal",
          { target: target.id, amount },
        );
    }
  }
}

export function createEffect(config: EffectConfig): Operation<SpellContext> {
  switch (config.type) {
    case "damage":
    case "heal":
      return new AmountEffect(config.type, config.amount);
    case "sequence":
      return new Sequence(config.effects.map(createEffect));
    case "parallel":
      return new Parallel(config.effects.map(createEffect));
    case "weighted":
      return new Weighted(
        config.effects.map((x) => ({
          weight: x.weight,
          operation: createEffect(x.effect),
        })),
      );
  }
}

export class Spell {
  readonly effect: Operation<SpellContext>;
  constructor(readonly config: SpellConfig) {
    if (
      [config.manaCost, config.range, config.radius ?? 0].some(
        (n) => !Number.isFinite(n) || n < 0,
      )
    )
      throw Error("Invalid spell");
    this.effect = createEffect(config.effect);
  }
}
