import { Sprite } from "../Graphics/Sprite";

import type {
    Point,
    Direction
} from "../Core/Types";

import { TileMovement } from "../World/Movement/TileMovement";

import { Stats } from "../Stats/Stats";
import { StatType } from "../utils/Types";

import { Inventory } from "../Inventory/Inventory";
import { Equipment } from "../Inventory/Equipment";
import { EquipmentManager } from "../Inventory/EquipmentManager";

import { AdvancedClass } from "./AdvancedClass";
import { CharacterClass } from "./CharacterClass";
import { Race } from "./Race";

import { QuestLog } from "../Quests/QuestLog";
import { Quest } from "../Quests/Quest";

import { Ability } from "../Abilities/Ability";

import { SpellBook } from "../Magic/SpellBook";
import { Spell } from "../Magic/Spell";

import type {
    SpellCastResult
} from "../Magic/SpellCastResult";

import {
    SpellCastingSystem
} from "../Magic/Systems/SpellCastingSystem";

import { SpellHistory } from "../Magic/SpellHistory";

import {
    StatusEffectSystem
} from "../Magic/Systems/StatusEffectSystem";

import type { Vector2 } from "../Graphics/SpriteTypes";
import type { Combatant } from "../Combat/Combatant";
import { GoldWallet } from "../Merchant/GoldWallet";

export enum Faction {
    Player = "player",
    Enemy = "enemy",
    Neutral = "neutral"
}


export interface CharacterConfig {
    id: string;
    name: string;
    faction: Faction;
	startingGold?: number;

    maxHealth: number;
    maxMana: number;

    attack: number;
    defense: number;

    spells: string[];

    race: Race;
    startingClass: CharacterClass;

    // Optional sprite definition identifier.
    spriteId?: string;

    // Optional movement configuration.
    initialPosition?: Point;
    initialDirection?: Direction;
    movementDuration?: number;
}


export class Character implements Combatant {
    // =====================================================
    // Identity and combat properties
    // =====================================================
    public teamId: string;
    public name: string;
    public faction: string;
	public readonly wallet: GoldWallet;

    public maxHealth: number;
    public maxMana: number;

    private _health: number;
    private _mana: number;

    public magicPower = 15;
    public isSilenced = false;


    // =====================================================
    // Character components
    // =====================================================

    public stats: Stats;
    public race: Race;

    public readonly inventory = new Inventory();

    public readonly equipment =
        new EquipmentManager();

    public readonly questLog = new QuestLog();

    public readonly spellBook = new SpellBook();

    public readonly spellHistory = new SpellHistory();

    public readonly statusEffects =
        new StatusEffectSystem();


    // =====================================================
    // Movement and character class
    // =====================================================

    private readonly movement: TileMovement;

    private currentClass: CharacterClass;


    // =====================================================
    // Constructor
    // =====================================================

    public constructor(
        public readonly config: CharacterConfig,
        public readonly sprite: Sprite,
        private readonly spellCastingSystem: SpellCastingSystem
    ) {
        this.name = config.name;

        this._health = config.maxHealth;
        this.maxHealth = config.maxHealth;

        this._mana = config.maxMana;
        this.maxMana = config.maxMana;

		this.wallet = new GoldWallet(
			config.startingGold ?? 0
		);

        this.stats = new Stats(
            config.startingClass.baseStats
        );

        this.race = config.race;
        this.race.apply(this.stats);

        this.faction = config.faction;
        this.teamId = config.faction;

        this.currentClass = config.startingClass;

        // TileMovement now owns the character's position.
        this.movement = new TileMovement(
            config.initialPosition ?? { x: 0, y: 0 },
            config.movementDuration ?? 0.15
        );

        this.movement.face(
            config.initialDirection ?? "down"
        );

        // Initialize the sprite's animation state.
        this.synchronizeSprite();
    }


    // =====================================================
    // Identity getters
    // =====================================================
    public get id(): string {
        return this.config.id;
    }

    public get characterClass(): CharacterClass {
        return this.currentClass;
    }

    // =====================================================
    // Health and mana getters
    // =====================================================
    public get health(): number {
        return this._health;
    }

    public get hp(): number {
        return this.health;
    }

    public get maxHp(): number {
        return this.maxHealth;
    }

    public get mana(): number {
        return this._mana;
    }

    public get isAlive(): boolean {
        return this._health > 0;
    }

    // =====================================================
    // Movement getters
    // =====================================================

    /**
     * Logical tile position.
     *
     * Used by collision detection, pathfinding,
     * combat targeting, and tile occupancy.
     */
    public get position(): Vector2 {
        return this.movement.position;
    }

    /**
     * Source tile during movement.
     */
    public get previousPosition(): Vector2 {
        return this.movement.previousPosition;
    }

    /**
     * Interpolated tile position.
     *
     * Used exclusively for rendering and
     * visual camera tracking.
     */
    public get visualPosition(): Vector2 {
        return this.movement.visualPosition;
    }

    public get isMoving(): boolean {
        return this.movement.isMoving;
    }

    public get direction(): Direction {
        return this.movement.facing;
    }

    public get movementProgress(): number {
        return this.movement.movementProgress;
    }

    public get movementDuration(): number {
        return this.movement.duration;
    }

    public set movementDuration(value: number) {
        this.movement.duration = value;
    }


    // =====================================================
    // Movement methods
    // =====================================================

    /**
     * Change the character's facing direction.
     */
	public setDirection(direction: Direction): void {
		this.movement.face(direction);
	}

    /**
     * Alias for setDirection.
     *
     * Useful for movement controllers and AI.
     */
    public face(direction: Direction): void {
        this.setDirection(direction);
    }

    /**
     * Begin movement to an adjacent tile.
     *
     * TilemapSystem must validate the destination
     * before calling this method.
     */
	public moveTo(position: Point): boolean {
		if (!this.isAlive) {
			return false;
		}

		return this.movement.moveTo(position);
	}

    /**
     * Immediately place the character at a tile.
     *
     * Used for spawning, map transitions,
     * loading saved games, and teleportation.
     */
    public setTilePosition(
        position: Point
    ): void {
        this.movement.teleport(position);

        this.synchronizeSprite();
    }

    public teleport(position: Point): void {
        this.setTilePosition(position);
    }

    /**
     * Complete any movement currently in progress.
     */
    public finishMovement(): void {
        this.movement.finishMovement();

        this.synchronizeSprite();
    }


    // =====================================================
    // Sprite animation
    // =====================================================

    /**
     * Synchronize the sprite's animation with
     * the character's current movement state.
     */
	
    private synchronizeSprite(): void {
        if (
            !this.isAlive &&
            this.sprite.hasAnimation("death")
        ) {
            this.sprite.play("death");
            return;
        }

        this.sprite.setMovement(
            this.movement.isMoving,
            this.movement.facing
        );
    }


    // =====================================================
    // Stats
    // =====================================================
    public getStat(name: string): number {
        return this.stats.get(name as StatType);
    }


    // =====================================================
    // Character classes
    // =====================================================
    public levelUpToAdvancedClass(
        advancedClass: AdvancedClass
    ): void {
        console.log(
            `${this.name} advanced to ${advancedClass.type}`
        );

        this.currentClass = advancedClass;

        Object.entries(
            advancedClass.baseStats
        ).forEach(([stat, value]) => {
            this.stats.modify(
                stat as StatType,
                value!
            );
        });

        // Gain new abilities when implemented.
    }


    // =====================================================
    // Equipment
    // =====================================================
    public equip(item: Equipment): void {
        this.equipment.equip(
            item,
            this.stats
        );
    }


    // =====================================================
    // Abilities
    // =====================================================

    public learnAbility(ability: Ability): void {
        // Retain existing ability implementation.
        // this.abilities.push(ability);
    }


    // =====================================================
    // Quests
    // =====================================================
    public acceptQuest(quest: Quest): void {
        this.questLog.addQuest(quest);
    }


    // =====================================================
    // Health management
    // =====================================================

    public damage(n: number): number {
        const amount = Math.min(
            this.health,
            Math.max(0, n)
        );

        this._health -= amount;

        if (!this.isAlive) {
            this.movement.finishMovement();
            this.synchronizeSprite();
        }

        return amount;
    }

    public heal(n: number): number {
        if (!this.isAlive) {
            return 0;
        }

        const amount = Math.min(
            Math.max(0, this.maxHealth - this._health),
            Math.max(0, n)
        );

        this._health += amount;

        return amount;
    }

    public takeDamage(
        amount: number,
        element: string = "physical"
    ): void {
        const actualDamage = this.damage(amount);

        console.log(
            `${this.name} takes ${actualDamage} ${element} damage`
        );
    }


    // =====================================================
    // Mana management
    // =====================================================
    public consumeMana(amount: number): void {
        this._mana = Math.max(
            0,
            this._mana - Math.max(0, amount)
        );
    }

	public restoreMana(amount: number): number {
		if (
			!this.isAlive ||
			!Number.isFinite(amount)
		) {
			return 0;
		}

		const restored = Math.min(
			Math.max(0, this.maxMana - this._mana),
			Math.max(0, amount)
		);

		this._mana += restored;

		return restored;
	}


    // =====================================================
    // Spells
    // =====================================================

    public learnSpell(spell: Spell): void {
        this.spellBook.learn(spell);
    }

    public forgetSpell(spellId: string): void {
        this.spellBook.forget(spellId);
    }

    public castSpell(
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


    // =====================================================
    // Status effects
    // =====================================================

    public addStatusEffect(
        statusId: string,
        duration: number
    ): void {
        // Delegate to StatusEffectSystem when
        // the corresponding API is available.

        console.log(
            `${this.name} receives ${statusId} for ${duration}s`
        );
    }


    // =====================================================
    // Update
    // =====================================================
	public update(dt: number): void {
		this.spellBook.update(dt);
		this.statusEffects.update(dt);
	}

	public updateMovement(dt: number): void {
		if (this.isAlive) {
			this.movement.update(dt);
		}
	}

	public updateAnimation(dt: number): void {
		this.synchronizeSprite();

		this.sprite.update(dt);
	}

    // =====================================================
    // Rendering
    // =====================================================

    public render(
        context: CanvasRenderingContext2D,
        tileSize: number,
        cameraX = 0,
        cameraY = 0
    ): void {
        const position = this.visualPosition;

        this.sprite.render(
            context,
            position.x * tileSize - cameraX,
            position.y * tileSize - cameraY,
            tileSize
        );
    }
}
