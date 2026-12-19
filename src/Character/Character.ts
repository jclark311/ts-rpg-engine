import { Sprite } from '../Graphics/Sprite';
import type { Point } from '../Core/Types';
import { Stats } from '../Stats/Stats';
import { StatType } from '../utils/Types';
import { Inventory } from '../Inventory/Inventory';
import { Equipment } from '../Inventory/Equipment';
import { AdvancedClass } from './AdvancedClass';
import { EquipmentManager } from '../Inventory/EquipmentManager';
import { QuestLog } from '../Quests/QuestLog';
import { Ability } from '../Abilities/Ability';
import { CharacterClass } from './CharacterClass';
import { Race } from './Race';
import { Quest } from '../Quests/Quest';
import { SpellBook } from '../Magic/SpellBook';
import { Spell } from '../Magic/Spell';
import type { SpellCastResult } from '../Magic/SpellCastResult';
import { SpellCastingSystem } from '../Magic/Systems/SpellCastingSystem';
import { SpellHistory } from '../Magic/SpellHistory';
import { StatusEffectSystem } from '../Magic/Systems/StatusEffectSystem';
import type { Vector2 } from '../Graphics/SpriteTypes';

export enum Faction {
    Player = "player",
    Enemy = "enemy",
    Neutral = "neutral"
}

export interface CharacterConfig {
  id: string;
  name: string;
  faction: Faction;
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
	private _health: number;
	private _mana: number;
	public magicPower = 15;
	public isSilenced = false;
	public readonly spellBook = new SpellBook();
	public readonly spellHistory = new SpellHistory();
    public readonly statusEffects = new StatusEffectSystem();
	faction: string;

    // public position: Vector2 = {
    //     x: 0,
    //     y: 0
    // };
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
		private readonly spellCastingSystem: SpellCastingSystem
	) {
		this.name = config.name;
		this._health = config.maxHealth;
		this._mana = config.maxMana;
		this.stats = new Stats(config.startingClass.baseStats);
		this.race = config.race;
		this.race.apply(this.stats);
		this.faction = config.faction;

		this.currentClass = config.startingClass;
		this.tile = { ...sprite.position };
	}

	get id() {
		return this.config.id;
	}

	get health(): number {
        return this._health;
    }

    get mana(): number {
        return this._mana;
    }

	get isAlive() {
		return this._health > 0;
	}

	get position(): Vector2 {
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
		if (!this.isAlive || !this.sprite.moveTo(p)) {
			return false;
		}

		this.tile = { ...p };
		return true;
	}

	damage(n: number): number {
		const amount = Math.min(this.health, Math.max(0, n));
		this._health -= amount;

		return amount;
	}

	heal(n: number): number {
		if (!this.isAlive) {
			return 0;
		}

		const amount = Math.min(this.config.maxHealth - this._health, Math.max(0, n));
		this._health += amount;

		return amount;
	}

	update(dt: number) {
		this.spellBook.update(dt);
		this.statusEffects.update(dt);
		this.sprite.update(dt);
	}

	// Spell System Refactor
	// get health(): number {
    //     return this._health;
    // }

    // get mana(): number {
    //     return this._mana;
    // }

    // get isAlive(): boolean {
    //     return this._health > 0;
    // }

    learnSpell(spell: Spell): void {
        this.spellBook.learn(spell);
    }

    forgetSpell(spellId: string): void {
        this.spellBook.forget(spellId);
    }

    castSpell(
        spellId: string,
        targets: readonly Character[] = [],
		position?: Vector2
    ): SpellCastResult {
        return this.spellCastingSystem.cast(
            this,
            spellId,
            targets,
			position
        );
    }

    consumeMana(amount: number): void {
        this._mana = Math.max(0, this._mana - amount);
    }

    takeDamage(
        amount: number,
        element: string = "physical"
    ): void {
        this._health = Math.max(
            0,
            this._health - amount
        );

        console.log(
            `${this.name} takes ${amount} ${element} damage`
        );
    }

    // heal(amount: number): void {
    //     this._health = Math.min(
    //         100,
    //         this._health + amount
    //     );
    // }

    addStatusEffect(
        statusId: string,
        duration: number
    ): void {
        // Delegate to the character's status effect system.
        console.log(
            `${this.name} receives ${statusId} for ${duration}s`
        );
    }

    // update(deltaTime: number): void {
    //     this.spellBook.update(deltaTime);
    // }
}
