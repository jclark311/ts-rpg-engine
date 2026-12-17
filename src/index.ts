import { GameContext } from './Core/GameContext';
import type { SpellConfig } from './Magic/Spell';
import { StatType, AdvancedClassType, ClassType, RaceType } from './utils/Types';
import { CharacterClass } from './Character/CharacterClass';
import { Race } from './Character/Race';

async function main() {
    const response = await fetch('./data/spells.json');
    
    if(!response.ok) throw Error('Spell load failed');
    
    const spells: SpellConfig[] = await response.json();

    // const fireball = new MagicSpell("Fireball", 2, 10, 25);

    const mageClass = new CharacterClass(
        ClassType.MAGE,
        { [StatType.INT]: 10, [StatType.VIT]: 5 },
        [],
        [AdvancedClassType.ARCHMAGE]
    );

    const rogueClass = new CharacterClass(
        ClassType.ROGUE,
        { [StatType.EVA]: 10 },
        [],
        [AdvancedClassType.ASSASSIN]
    )

    const elfRace = new Race(RaceType.ELF, {
        [StatType.DEX]: 2,
        [StatType.INT]: 3
    });

    const goblinRace = new Race(RaceType.GOBLIN, {
        [StatType.DEX]: 2,
        [StatType.INT]: 3
    });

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
    
    const game = await GameContext.create(
        document.querySelector('canvas')!,
        './maps/dungeon.json',
        [
            {
                id:'player',
                name:'Hero',
                faction:'party',
                maxHealth:100,
                maxMana:30,
                attack:12,
                defense:4,
                spells:['fireball'],
                race: elfRace,
                startingClass: mageClass,
                image:'./images/player.png'
            },
            {
                id:'goblin',
                name:'Goblin',
                faction:'enemy',
                maxHealth:40,
                maxMana:0,
                attack:7,
                defense:2,
                spells:[],
                race: goblinRace,
                startingClass: rogueClass,
                image:'./images/goblin.png'
            }
        ],
        spells
    );
    
    game.eventBus.subscribe('spell:cast', console.log);
    game.eventBus.subscribe('combat:damage', console.log);
    
    window.addEventListener('keydown', e => {
        if (e.repeat) return;
        
        const enemy = game.world.characters.find(c => c.id === 'goblin');
        
        if (!enemy) return;
        
        if (e.key === 'a') game.combatSystem.attack(game.player, enemy);
        
        if (e.key === 'f') void game.combatSystem.cast(game.player, 'fireball', enemy).catch(console.error);
    });
    
    game.engine.start();
}

void main().catch(console.error);
