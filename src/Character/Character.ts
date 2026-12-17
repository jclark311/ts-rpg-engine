import { Sprite } from "../Graphics/Sprite";
import type { Point } from "../Core/Types";
import { Stats } from "../Stats/Stats";
import { StatType } from "../utils/Types";
import { Inventory } from "../Inventory/Inventory";
import { Equipment } from "../Inventory/Equipment";
import { AdvancedClass } from "./AdvancedClass";
import { EquipmentManager } from "../Inventory/EquipmentManager";
import { QuestLog } from "../Quests/QuestLog";
import { Ability } from "../Abilities/Ability";
import { CharacterClass } from "./CharacterClass";
import { Race } from "./Race";
import { Quest } from "../Quests/Quest";

export interface CharacterConfig {
	id: string;
	name: string;
	faction: string;
	maxHealth: number;
	maxMana: number;
	attack: number;
	defense: number;
	spells: string[];
	race: Race;
    startingClass: CharacterClass;
}

export class Character {
	name: string;
	health: number;
	mana: number;
	public stats: Stats;
	public race: Race;
	public inventory: Inventory = new Inventory();
	public equipment: EquipmentManager = new EquipmentManager();
	public questLog: QuestLog = new QuestLog();

	private tile: Point;
	private currentClass: CharacterClass;

	constructor(
		readonly config: CharacterConfig,
		readonly sprite: Sprite,
	) {
		this.name = config.name;
		this.health = config.maxHealth;
		this.mana = config.maxMana;
		this.stats = new Stats(config.startingClass.baseStats);
		this.race = config.race;
		this.race.apply(this.stats);

		this.currentClass = config.startingClass;
		this.tile = { ...sprite.position };
	}

	get id() {
		return this.config.id;
	}

	get alive() {
		return this.health > 0;
	}

	get position(): Point {
		return { ...this.tile };
	}

	levelUpToAdvancedClass(advancedClass: AdvancedClass) {
		console.log(`${this.name} advanced to ${advancedClass.type}`);

		this.currentClass = advancedClass;
		
		// Apply stat boosts
		Object.entries(advancedClass.baseStats).forEach(([stat, value]) => {
			this.stats.modify(stat as StatType, value!);
		});

		// Gain new abilities
		// this.abilities.push(...advancedClass.abilities);
	}

	equip(item: Equipment) {
		this.equipment.equip(item, this.stats);
	}

	learnAbility(ability: Ability) {
		// this.abilities.push(ability);
	}

	acceptQuest(quest: Quest) {
		this.questLog.addQuest(quest);
	}

	moveTo(p: Point): boolean {
		if (!this.alive || !this.sprite.moveTo(p)) {
			return false;
		}

		this.tile = { ...p };
		return true;
	}

	damage(n: number): number {
		const amount = Math.min(this.health, Math.max(0, n));
		this.health -= amount;

		return amount;
	}

	heal(n: number): number {
		if (!this.alive) {
			return 0;
		}

		const amount = Math.min(
			this.config.maxHealth - this.health,
			Math.max(0, n),
		);
		this.health += amount;

		return amount;
	}

	update(dt: number) {
		this.sprite.update(dt);
	}
}
