export default class Dice {
    constructor(
        public readonly count: number,
        public readonly sides: number,
        public readonly bonus = 0,
    ) {}

    static create(notation: string): Dice {
        const match = notation.trim().match(/^(\d+)d(\d+)([+-]\d+)?$/i);
        if (!match) throw new Error(`Invalid dice notation: ${notation}`);
        return new Dice(Number(match[1]), Number(match[2]), Number(match[3] ?? 0));
    }

    roll(random: () => number = Math.random): number {
        let total = this.bonus;
        for (let i = 0; i < this.count; i += 1) {
            total += Math.floor(random() * this.sides) + 1;
        }
        return total;
    }
}
