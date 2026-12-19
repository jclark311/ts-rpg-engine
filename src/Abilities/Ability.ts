import { Character } from '../Character/Character';

export abstract class Ability {
  constructor(
    public name: string,
    public cooldown: number,
  ) {}

  abstract use(target: Character): void;
}
