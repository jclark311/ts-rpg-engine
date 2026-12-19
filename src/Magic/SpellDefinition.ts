export interface SpellDefinition {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly manaCost: number;
  readonly cooldown: number;
}