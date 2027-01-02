/** Optional wallet if Character does not already own gold. Persist balance in saves. */
export class GoldWallet {
    private value = 0;
    constructor(startingGold = 0) { this.setBalance(startingGold); }
    public get balance(): number { return this.value; }
    public setBalance(value: number): void {
        if (!Number.isSafeInteger(value) || value < 0) throw new Error("Gold must be a nonnegative safe integer.");
        this.value = value;
    }
}
