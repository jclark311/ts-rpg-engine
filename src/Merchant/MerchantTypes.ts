import type { DialogueMerchantRequest } from "../Dialogue/DialogueTypes";

export type MerchantMode = DialogueMerchantRequest["mode"];
export type ItemCategory = "weapon" | "armor" | "consumable" | "material" | "misc";

/** Trading/display metadata only. itemId refers to your real item factory/inventory. */
export interface MerchantItem {
    id: string;
    name: string;
    category: ItemCategory;
    description: string;
}

export interface MerchantOffer {
    itemId: string;
    /** Undefined means this merchant does not sell the item. */
    buyPrice?: number;
    /** Undefined means this merchant will not buy the item from the player. */
    sellPrice?: number;
    /** null is unlimited stock; 0 is initially sold out. */
    stock: number | null;
}

export interface RestService {
    id: string;
    name: string;
    description: string;
    price: number;
    kind: "rest";
}

export interface MerchantDefinition {
    id: string;
    name: string;
    offers: readonly MerchantOffer[];
    services: readonly RestService[];
}

export type TradeResult = { ok: true; message: string } | { ok: false; message: string };

/**
 * Synchronous, atomic customer boundary: all methods must either commit the entire
 * operation or leave the player's gold, inventory, and health/mana unchanged.
 * Never include equipped, quest-locked or otherwise restricted units in sellableQuantity.
 */
export interface MerchantCustomer {
    getGold(): number;
    getSellableQuantity(itemId: string): number;
    purchase(itemId: string, quantity: number, total: number): TradeResult;
    sell(itemId: string, quantity: number, total: number): TradeResult;
    rest(service: RestService, total: number): TradeResult;
}

export interface MerchantRow {
    id: string;
    name: string;
    description: string;
    category: ItemCategory | "service";
    unitPrice: number;
    /** Units available for this operation. null means unlimited. */
    available: number | null;
    owned: number | null;
}

export interface MerchantView {
    merchantId: string;
    name: string;
    mode: MerchantMode;
    gold: number;
    rows: readonly MerchantRow[];
    selectedIndex: number;
    quantity: number;
    total: number;
    confirming: boolean;
    message: string;
}

export type MerchantEvent = {
    type: "transaction";
    merchantId: string;
    mode: MerchantMode;
    itemOrServiceId: string;
    quantity: number;
    total: number;
};
