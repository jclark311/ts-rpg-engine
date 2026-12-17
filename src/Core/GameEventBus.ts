export interface GameEvents {
  "combat:damage": { target: string; amount: number };
  "combat:heal": { target: string; amount: number };
  "spell:cast": { caster: string; spell: string };
}
export class GameEventBus {
  private listeners = new Map<keyof GameEvents, Set<(event: never) => void>>();
  subscribe<K extends keyof GameEvents>(
    type: K,
    handler: (event: GameEvents[K]) => void,
  ): () => void {
    let set = this.listeners.get(type);
    if (!set) this.listeners.set(type, (set = new Set()));
    set.add(handler);
    return () => {
      set.delete(handler);
    };
  }
  emit<K extends keyof GameEvents>(type: K, event: GameEvents[K]): void {
    for (const handler of [...(this.listeners.get(type) ?? [])])
      handler(event as never);
  }
}
