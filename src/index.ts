import { GameContext } from './Core/GameContext';
// import type { SpellConfig } from './Magic/Spell';
import type { SpellConfig } from './Magic/SpellConfig';
import { StatType, AdvancedClassType, ClassType, RaceType } from './utils/Types';
import { CharacterClass } from './Character/CharacterClass';
import { Race } from './Character/Race';
import type { GameEvents } from './Events/GameEvents';
import spellConfigs from "./Data/Spells.json";
import { GameEventBus } from './Core/GameEventBus';
import { SpellCastingSystem } from './Magic/Systems/SpellCastingSystem';
import { SpellFactory } from './Magic/Factories/SpellFactory';
import { Character } from './Character/Character';
import { Sprite } from './Graphics/Sprite';
import { loadImage } from './Core/Types';
import { AoEDamageSpell } from './Magic/Spells/AoEDamageSpell';
import { Faction } from './Character/Character';
import { SpellEffectFactory } from './Magic/Factories/SpellEffectFactory';
import { DamageSpellCreator } from './Magic/Factories/Creators/DamageSpellCreator';
import { AoESpellCreator } from './Magic/Factories/Creators/AoESpellCreator';
import { DoTSpellCreator } from './Magic/Factories/Creators/DoTDamageSpell';
import { ComboSpellCreator } from './Magic/Factories/Creators/ComboSpellCreator';
import { CompositeSpellCreator } from './Magic/Factories/Creators/CompositeSpellCreator';

async function main() {
    const response = await fetch('./data/spells.json');

    if (!response.ok) throw Error('Spell load failed');

    const spells: SpellConfig[] = await response.json();

    // const fireball = new MagicSpell("Fireball", 2, 10, 25);

    const mageClass = new CharacterClass(
        ClassType.MAGE,
        { [StatType.INT]: 10, [StatType.VIT]: 5 },
        [],
        [AdvancedClassType.ARCHMAGE],
    );

    const rogueClass = new CharacterClass(
        ClassType.ROGUE,
        { [StatType.EVA]: 10 },
        [],
        [AdvancedClassType.ASSASSIN],
    );

    const elfRace = new Race(RaceType.ELF, {
        [StatType.DEX]: 2,
        [StatType.INT]: 3,
    });

    const goblinRace = new Race(RaceType.GOBLIN, {
        [StatType.DEX]: 2,
        [StatType.INT]: 3,
    });

    // const events = new GameEventBus();

    // const castingSystem = new SpellCastingSystem(events);

    // const spellFactory = new SpellFactory(
    //     spellConfigs as SpellConfig[]
    // );

    const mageConfig = {
        id: 'mage',
        name: 'Merlin',
        faction: Faction.Player,
        maxHealth: 100,
        maxMana: 30,
        attack: 12,
        defense: 4,
        spells: ['fireball'],
        race: elfRace,
        startingClass: mageClass,
        image: './images/player.png',
    }

    const clericConfig = {
        id: 'cleric',
        name: 'Freja',
        faction: Faction.Player,
        maxHealth: 100,
        maxMana: 30,
        attack: 12,
        defense: 4,
        spells: ['heal'],
        race: elfRace,
        startingClass: mageClass,
        image: './images/player.png',
    }

    const goblinConfig = {
        id: 'goblin',
        name: 'Golga',
        faction: Faction.Enemy,
        maxHealth: 100,
        maxMana: 30,
        attack: 12,
        defense: 4,
        spells: ['heal'],
        race: goblinRace,
        startingClass: rogueClass,
        image: './images/goblin.png',
    }

    let mageImage = await loadImage(mageConfig.image);
    let goblinImage = await loadImage(goblinConfig.image);

    // config, new Sprite(await loadImage(config.image), spawn.position), castingSystem
    // const mage = new Character(mageConfig, new Sprite(await loadImage(mageConfig.image), {x: 5, y: 15}), castingSystem);
    // const cleric = new Character(clericConfig, new Sprite(await loadImage(clericConfig.image), {x: 25, y: 25}), castingSystem);
    // const goblin = new Character(goblinConfig, new Sprite(await loadImage(goblinConfig.image), {x: 35, y: 45}), castingSystem);

    // mage.learnSpell(
    //     spellFactory.createSpell("fireball")
    // );

    // cleric.learnSpell(
    //     spellFactory.createSpell("heal")
    // );

    // mage.castSpell("fireball", [goblin]);

    // cleric.castSpell("heal", [mage]);

    // // Fails because Fireball is on cooldown.
    // const result = mage.castSpell("fireball", [goblin]);

    // if (!result.success) {
    //     console.log(result.reason);
    // }

    // // Advance game time by three seconds.
    // mage.update(3);

    // // Fireball is available again.
    // mage.castSpell("fireball", [goblin]);

    // Every enemy within three world units of the goblin is automatically affected.
    const meteor = new AoEDamageSpell(
        {
            id: "meteor",
            name: "Meteor",
            description: "Summons a meteor from the sky.",
            manaCost: 35,
            cooldown: 8
        },
        {
            power: 50,
            element: "fire",
            radius: 3,
            center: "target",
            friendlyFire: false,
            falloff: true
        }
    );

    // mage.learnSpell(meteor);

    // mage.castSpell("meteor", [goblin]);

    // const inferno = new ComboDamageSpell(
    //     {
    //         id: "inferno",
    //         name: "Inferno",
    //         description: "Unleashes a powerful fire combo.",
    //         manaCost: 30,
    //         cooldown: 5
    //     },
    //     {
    //         power: 60,
    //         element: "fire",
    //         combos: [
    //             {
    //                 sequence: [
    //                     "fireball",
    //                     "wind-slash"
    //                 ],
    //                 window: 5,
    //                 multiplier: 2.0,
    //                 bonusEffects: [
    //                     new ApplyStatusEffect("burn", 5)
    //                 ]
    //             },
    //             {
    //                 sequence: [
    //                     "fireball",
    //                     "fireball"
    //                 ],
    //                 window: 8,
    //                 multiplier: 1.5
    //             }
    //         ]
    //     }
    // );

    // Casting the combo
        // mage.castSpell("fireball", [goblin]);

        // mage.castSpell("wind-slash", [goblin]);

        // mage.castSpell("inferno", [goblin]);
    

    // A ground-targeted spell would instead be cast using:
    // mage.castSpell("meteor-shower", [], {
    //     x: 12,
    //     y: 8
    // });


    // A caster-centered spell would simply be:
    // mage.castSpell("frost-nova");

    // Using AoE, Combo, and DoT Damage Spells
    // const meteor = spellFactory.createSpell("meteor");
    // const flameCombo = spellFactory.createSpell("flame-combo");
    // const poison = spellFactory.createSpell("poison");

    // mage.learnSpell(meteor);
    // mage.learnSpell(flameCombo);
    // mage.learnSpell(poison);

    // mage.castSpell("meteor", [goblin]);
    // mage.castSpell("flame-combo", [goblin]);
    // mage.castSpell("poison", [goblin]);






  // const hero = new Character("Aeris", elfRace, mageClass);

  // const staff = new Equipment("Wizard Staff", EquipmentSlot.WEAPON, {
  //     [StatType.INT]: 5
  // });

  // hero.equip(staff);

  // const quest = new Quest("q1", "Defeat the Goblin King");
  // hero.acceptQuest(quest);

  // canvas: HTMLCanvasElement,
  // mapUrl: string,
  // configs: (CharacterConfig & { image: string })[],
  // spells: SpellConfig[],
  // playerId = "player",

    const game = new GameContext(
        spells as SpellConfig[]
    );

    const effectFactory = new SpellEffectFactory();

    const spellFactory = new SpellFactory(
        spells as SpellConfig[]
    )
        .register("damage", new DamageSpellCreator())
        .register("aoe", new AoESpellCreator())
        .register("dot", new DoTSpellCreator())
        .register("combo", new ComboSpellCreator(effectFactory))
        .register("composite", new CompositeSpellCreator(effectFactory));

    const mageSprite = new Sprite(mageImage, { x: 5, y: 15 });
    const goblinSprite = new Sprite(goblinImage, { x: 96, y: 32 });
    const enemy = game.createCharacter(goblinConfig, goblinSprite);
    const mage = game.createCharacter(mageConfig, mageSprite);
    mage.learnSpell(
        spellFactory.createSpell("fireball")
    );

    mage.learnSpell(
        spellFactory.createSpell("meteor")
    );

    mage.learnSpell(
        spellFactory.createSpell("poison")
    );

    mage.learnSpell(
        spellFactory.createSpell("inferno")
    );

    mage.learnSpell(
        spellFactory.createSpell("wind-slash")
    );


//   const game = await GameContext.create(
//     document.querySelector('canvas')!,
//     './maps/dungeon.json',
//     [
//       {
//         id: 'player',
//         name: 'Hero',
//         faction: Faction.Player,
//         maxHealth: 100,
//         maxMana: 30,
//         attack: 12,
//         defense: 4,
//         spells: ['fireball'],
//         race: elfRace,
//         startingClass: mageClass,
//         image: './images/player.png',
//       },
//       {
//         id: 'goblin',
//         name: 'Goblin',
//         faction: Faction.Enemy,
//         maxHealth: 40,
//         maxMana: 0,
//         attack: 7,
//         defense: 2,
//         spells: [],
//         race: goblinRace,
//         startingClass: rogueClass,
//         image: './images/goblin.png',
//       },
//     ],
//     spells,
//   );
    game.eventBus.subscribe("spell:cast", event => {
        console.log(
            `${event.caster.name} casts ${event.spell.name}`
        );

        for (const target of event.targets) {
            console.log(`Selected target: ${target.name}`);
        }
    });
//   game.eventBus.subscribe('spell:cast', console.log);
//   game.eventBus.subscribe('combat:damage', console.log);

  window.addEventListener('keydown', (e) => {
    if (e.repeat) {return;}

    // const enemy = game.world.characters.find((c) => c.id === 'goblin');
    
    
    if (!enemy) {return;}

    // if (e.key === 'a') {game.combatSystem.attack(game.player, enemy);}

    if (e.key === 'f') {
        // void game.combatSystem.cast(game.player, 'fireball', enemy).catch(console.error);
    }
  });

  game.engine.start();
}

void main().catch(console.error);
