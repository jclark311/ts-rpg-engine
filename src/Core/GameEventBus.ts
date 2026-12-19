import { Spell } from "../Magic/Spell";
import { Character } from "../Character/Character";
import type { GameEvents } from "../Events/GameEvents";

export class GameEventBus {
    private readonly listeners: {
        [K in keyof GameEvents]?:
            Set<(event: GameEvents[K]) => void>;
    } = {};

    subscribe<K extends keyof GameEvents>(
        type: K,
        listener: (event: GameEvents[K]) => void
    ): () => void {
        const listeners = (
            this.listeners[type] ??= new Set()
        );

        listeners.add(listener);

        return () => {
            listeners.delete(listener);
        };
    }

    publish<K extends keyof GameEvents>(
        type: K,
        event: GameEvents[K]
    ): void {
        this.listeners[type]?.forEach(listener => {
            listener(event);
        });
    }
}

// events.subscribe("spell:cast", event => {
//     console.log(
//         `${event.caster.name} casts ${event.spell.name}`
//     );
// });

// Original Implementation:
// export interface GameEvents {
// 	'combat:damage': { target: string; amount: number };
// 	'combat:heal': { target: string; amount: number };
// 	'spell:cast': { caster: string; spell: string };
// }

// export class GameEventBus {
// 	private listeners = new Map<keyof GameEvents, Set<(event: never) => void>>();

// 	subscribe<K extends keyof GameEvents>(
// 		type: K,
// 		handler: (event: GameEvents[K]) => void,
// 	): () => void {
// 		let set = this.listeners.get(type);

// 		if (!set) this.listeners.set(type, (set = new Set()));

// 		set.add(handler);

// 		return () => {
// 			set.delete(handler);
// 		};
// 	}

// 	emit<K extends keyof GameEvents>(type: K, event: GameEvents[K]): void {
// 		for (const handler of [...(this.listeners.get(type) ?? [])]) handler(event as never);
// 	}
// }
