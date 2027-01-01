export interface TriggerState {
    activationCount: number;
    lastActivatedAt: number;
}

export interface TriggerStateSnapshot {
    key: string;
    state: TriggerState;
}

export class TriggerStateStore {
    private readonly states = new Map<string, TriggerState>();

    public get(
        mapId: string,
        objectId: number
    ): TriggerState | undefined {

        return this.states.get(
            this.createKey(mapId, objectId)
        );
    }

    public canActivate(
        mapId: string,
        objectId: number,
        once: boolean,
        cooldown: number,
        now: number
    ): boolean {

        const state = this.get(mapId, objectId);

        if (!state) {
            return true;
        }

        if (once && state.activationCount > 0) {
            return false;
        }

        return (
            now - state.lastActivatedAt >= cooldown
        );
    }

    public recordActivation(
        mapId: string,
        objectId: number,
        now: number
    ): void {

        const key = this.createKey(mapId, objectId);

        const previous = this.states.get(key);

        this.states.set(key, {
            activationCount:
                (previous?.activationCount ?? 0) + 1,

            lastActivatedAt: now
        });
    }

    public reset(
        mapId: string,
        objectId: number
    ): void {

        this.states.delete(
            this.createKey(mapId, objectId)
        );
    }

    public clear(): void {
        this.states.clear();
    }

    public serialize(): TriggerStateSnapshot[] {

        return Array.from(
            this.states,
            ([key, state]) => ({
                key,
                state: { ...state }
            })
        );
    }

    public restore(
        snapshots: readonly TriggerStateSnapshot[]
    ): void {

        this.states.clear();

        for (const snapshot of snapshots) {

            this.states.set(
                snapshot.key,
                { ...snapshot.state }
            );
        }
    }

    private createKey(
        mapId: string,
        objectId: number
    ): string {

        return JSON.stringify([mapId, objectId]);
    }
}