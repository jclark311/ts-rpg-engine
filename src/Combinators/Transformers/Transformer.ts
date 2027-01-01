export interface Transformer<T> {
    transform(value: T): T;
}

// Polymorphic Modifiers: 
class AddModifier implements Transformer<number> {
    constructor(private readonly amount: number) {}

    transform(value: number): number {
        return value + this.amount;
    }
}

class MultiplyModifier implements Transformer<number> {
    constructor(private readonly multiplier: number) {}

    transform(value: number): number {
        return value * this.multiplier;
    }
}

class ClampModifier implements Transformer<number> {
    constructor(
        private readonly min: number,
        private readonly max: number
    ) {}

    transform(value: number): number {
        return Math.min(
            this.max,
            Math.max(this.min, value)
        );
    }
}


// const damagePipeline = new Pipeline<number>([
//     new AddModifier(15),       // Weapon bonus
//     new MultiplyModifier(1.5), // Strength modifier
//     new MultiplyModifier(2),   // Critical hit
//     new AddModifier(-20),      // Armor reduction
//     new ClampModifier(0, 999)
// ]);

// const damage = damagePipeline.transform(25);

// console.log(damage); // 100