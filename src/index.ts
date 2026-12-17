import {GameContext} from './Core/GameContext';
import type {SpellConfig} from './Magic/Spell';

async function main() {
    const response = await fetch('./data/spells.json');
    
    if(!response.ok) throw Error('Spell load failed');
    
    const spells: SpellConfig[] = await response.json();
    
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
