import { Character } from '../Character/Character';
import { distance } from '../Core/Types';
import { GameEventBus } from '../Core/GameEventBus';
// import { SpellSystem } from '../Magic/SpellSystem';
import { SpellCastingSystem } from '../Magic/Systems/SpellCastingSystem';

export class CombatSystem {
	constructor(
		// private spellCastingSystem
		// private spells: SpellSystem,
		private events: GameEventBus,
		private characters: () => Character[],
	) {}

	attack(a: Character, b: Character) {
		const roster = this.characters();
		if (
			!roster.includes(a) ||
			!roster.includes(b) ||
			!a.isAlive ||
			!b.isAlive ||
			a.config.faction === b.config.faction ||
			distance(a.position, b.position) !== 1
		) return false;

		const amount = b.damage(Math.max(1, a.config.attack - b.config.defense));
		// this.events.publish('combat:damage', { target: b.id, amount });
		return true;
	}

	// cast(a: Character, id: string, b: Character) {
	// 	return this.spells.cast(a, id, b, this.characters());
	// }
}
