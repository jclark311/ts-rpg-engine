export interface SpellHistoryEntry {
    readonly spellId: string;
    readonly timestamp: number;
}

export class SpellHistory {
    private entries: SpellHistoryEntry[] = [];

    constructor(
        private readonly maxEntries: number = 50
    ) {}

    record(
        spellId: string,
        timestamp: number
    ): void {
        this.entries.push({
            spellId,
            timestamp
        });

        if (this.entries.length > this.maxEntries) {
            this.entries.shift();
        }
    }

    matchesSequence(
        sequence: readonly string[],
        window: number,
        timestamp: number
    ): boolean {
        if (sequence.length === 0) {
            return false;
        }

        const recent = this.entries.filter(
            entry =>
                entry.timestamp <= timestamp &&
                timestamp - entry.timestamp <= window
        );

        if (recent.length < sequence.length) {
            return false;
        }

        const tail = recent.slice(-sequence.length);

        return sequence.every(
            (spellId, index) =>
                tail[index].spellId === spellId
        );
    }

    getAll(): readonly SpellHistoryEntry[] {
        return [...this.entries];
    }

    clear(): void {
        this.entries = [];
    }
}