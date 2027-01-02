import type { MerchantCustomer, RestService, TradeResult } from "./MerchantTypes";

/**
 * Bind to the real Character/Inventory/ItemFactory rather than creating a second inventory.
 * The mutation callbacks must be synchronous, all-or-nothing, non-throwing, and must not
 * invoke game updates or transactions reentrantly. setGold is an infallible assignment
 * for a value already validated by this adapter.
 */
export interface CharacterCommerceBindings<C> {
    getGold(character: C): number;
    setGold(character: C, value: number): void;
    /** Count only unequipped and otherwise sellable items. */
    sellableQuantity(character: C, itemId: string): number;
    /** Resolve canonical itemId through your item factory and add all units or none. */
    tryAdd(character: C, itemId: string, quantity: number): boolean;
    /** Remove all requested sellable units or none. */
    tryRemove(character: C, itemId: string, quantity: number): boolean;
    /** Restore health/mana or refuse without changing either. */
    tryRest(character: C, service: RestService): boolean;
}

function failure(message: string): TradeResult { return { ok: false, message }; }
function validAmount(n: number): boolean { return Number.isSafeInteger(n) && n >= 0; }
function validQuantity(n: number): boolean { return validAmount(n) && n > 0; }

/** Lazily resolves the active player after GameContext has initialized. */
export class CharacterMerchantCustomer<C> implements MerchantCustomer {
    private readonly getCharacter: () => C;
    private readonly bindings: CharacterCommerceBindings<C>;

    constructor(getCharacter: () => C, bindings: CharacterCommerceBindings<C>) {
        this.getCharacter = getCharacter;
        this.bindings = bindings;
    }

    public getGold(): number { return this.bindings.getGold(this.getCharacter()); }

    public getSellableQuantity(itemId: string): number {
        return this.bindings.sellableQuantity(this.getCharacter(), itemId);
    }

    public purchase(itemId: string, quantity: number, total: number): TradeResult {
        const c = this.getCharacter();
        const gold = this.bindings.getGold(c);
        if (!validAmount(gold) || !validAmount(total) || !validQuantity(quantity)) return failure("Invalid transaction.");
        if (gold < total) return failure("Not enough gold.");
        if (!this.bindings.tryAdd(c, itemId, quantity)) return failure("Inventory is full or item is unavailable.");
        this.bindings.setGold(c, gold - total);
        return { ok: true, message: "Purchase complete." };
    }

    public sell(itemId: string, quantity: number, total: number): TradeResult {
        const c = this.getCharacter();
        const gold = this.bindings.getGold(c);
        const owned = this.bindings.sellableQuantity(c, itemId);
        if (!validAmount(gold) || !validAmount(total) || !validQuantity(quantity) || !validAmount(owned)) return failure("Invalid transaction.");
        if (owned < quantity) return failure("Not enough sellable items.");
        if (!validAmount(gold + total)) return failure("Gold balance would overflow.");
        if (!this.bindings.tryRemove(c, itemId, quantity)) return failure("Those items cannot be sold.");
        this.bindings.setGold(c, gold + total);
        return { ok: true, message: "Sale complete." };
    }

    public rest(service: RestService, total: number): TradeResult {
        const c = this.getCharacter();
        const gold = this.bindings.getGold(c);
        if (!validAmount(gold) || !validAmount(total)) return failure("Invalid transaction.");
        if (gold < total) return failure("Not enough gold.");
        if (!this.bindings.tryRest(c, service)) return failure("You cannot rest right now.");
        this.bindings.setGold(c, gold - total);
        return { ok: true, message: "You feel rested. Health and mana restored." };
    }
}

/** Optional convenience adapter for a Character which owns a GoldWallet. */
export interface WalletCharacter {
    readonly wallet: { readonly balance: number; setBalance(value: number): void };
    readonly isAlive: boolean;
    readonly health: number;
    readonly mana: number;
    readonly maxHealth: number;
    readonly maxMana: number;
    heal(amount: number): number;
    restoreMana(amount: number): number;
}

export type InventoryCommerceBindings<C> = Pick<CharacterCommerceBindings<C>,
    "sellableQuantity" | "tryAdd" | "tryRemove">;

/**
 * Supplies wallet/rest bindings for the optional GoldWallet + Character.restoreMana().
 * Only the three inventory callbacks depend on the user's actual Inventory API.
 */
export function createWalletCommerceBindings<C extends WalletCharacter>(
    inventory: InventoryCommerceBindings<C>
): CharacterCommerceBindings<C> {
    return {
        getGold: c => c.wallet.balance,
        setGold: (c, gold) => c.wallet.setBalance(gold),
        sellableQuantity: (c, id) => inventory.sellableQuantity(c, id),
        tryAdd: (c, id, count) => inventory.tryAdd(c, id, count),
        tryRemove: (c, id, count) => inventory.tryRemove(c, id, count),
        tryRest: c => {
            if (!c.isAlive) return false;
            c.heal(Math.max(0, c.maxHealth - c.health));
            c.restoreMana(Math.max(0, c.maxMana - c.mana));
            return true;
        },
    };
}
