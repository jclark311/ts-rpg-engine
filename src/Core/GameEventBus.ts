import { Spell } from "../Magic/Spell";
import { Character } from "../Character/Character";
import type { GameEvents } from "../Events/GameEvents";

export type EventHandler<T> = (event: T) => void;

export type EventListeners<TEvents> = {
    [K in keyof TEvents]?: Set<EventHandler<TEvents[K]>>;
};

export type Unsubscribe = () => void;

export class GameEventBus<TEvents = GameEvents> {

    private readonly listeners: EventListeners<TEvents> = {};

    public subscribe<K extends keyof TEvents>(
        type: K,
        handler: EventHandler<TEvents[K]>
    ): Unsubscribe {

        let listeners = this.listeners[type];

        if (!listeners) {

            listeners = new Set<EventHandler<TEvents[K]>>();

            this.listeners[type] = listeners;
        }

        listeners.add(handler);

        return () => this.unsubscribe(type, handler);
    }

    public unsubscribe<K extends keyof TEvents>(
        type: K,
        handler: EventHandler<TEvents[K]>
    ): void {

        const listeners = this.listeners[type];

        if (!listeners) {
            return;
        }

        listeners.delete(handler);

        if (listeners.size === 0) {
            delete this.listeners[type];
        }
    }

    public publish<K extends keyof TEvents>(
        type: K,
        event: TEvents[K]
    ): void {

        const listeners = this.listeners[type];

        if (!listeners) {
            return;
        }

        for (const handler of [...listeners]) {
            handler(event);
        }
    }

    public once<K extends keyof TEvents>(
        type: K,
        handler: EventHandler<TEvents[K]>
    ): Unsubscribe {

        const wrapper: EventHandler<TEvents[K]> = event => {

            this.unsubscribe(type, wrapper);

            handler(event);
        };

        return this.subscribe(type, wrapper);
    }

    public clear<K extends keyof TEvents>(
        type: K
    ): void {

        delete this.listeners[type];
    }

    public clearAll(): void {

        for (const type of Reflect.ownKeys(this.listeners)) {

            delete this.listeners[type as keyof TEvents];
        }
    }

    public listenerCount<K extends keyof TEvents>(
        type: K
    ): number {

        return this.listeners[type]?.size ?? 0;
    }

    public hasListeners<K extends keyof TEvents>(
        type: K
    ): boolean {

        return this.listenerCount(type) > 0;
    }
}

// export class GameEventBus {
//     private readonly listeners: {
//         [K in keyof GameEvents]?:
//             Set<(event: GameEvents[K]) => void>;
//     } = {};

//     subscribe<K extends keyof GameEvents>(
//         type: K,
//         listener: (event: GameEvents[K]) => void
//     ): () => void {
//         const listeners = (
//             this.listeners[type] ??= new Set()
//         );

//         listeners.add(listener);

//         return () => {
//             listeners.delete(listener);
//         };
//     }

//     publish<K extends keyof GameEvents>(
//         type: K,
//         event: GameEvents[K]
//     ): void {
//         this.listeners[type]?.forEach(listener => {
//             listener(event);
//         });
//     }
// }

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
