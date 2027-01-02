import type { DialogueInput, DialogueMerchantPort, DialogueMerchantRequest } from "../Dialogue/DialogueTypes";
import { MerchantRegistry } from "./MerchantRegistry";
import type {
    MerchantCustomer, MerchantDefinition, MerchantEvent, MerchantMode,
    MerchantOffer, MerchantRow, MerchantView, TradeResult,
} from "./MerchantTypes";

interface Session {
    merchant: MerchantDefinition;
    mode: MerchantMode;
    selectedIndex: number;
    quantity: number;
    confirming: boolean;
    message: string;
}

const MAX_QUANTITY = 99;
function validAmount(value: number): boolean { return Number.isSafeInteger(value) && value >= 0; }

/**
 * Modal merchant interaction. DialogueSystem owns the parent session and returns
 * to the configured next dialogue node after close().
 */
export class MerchantSystem implements DialogueMerchantPort {
    private session: Session | undefined;
    private transacting = false;
    private readonly registry: MerchantRegistry;
    private readonly customer: MerchantCustomer;
    private readonly onEvent: ((event: MerchantEvent) => void) | undefined;
    /** Only modified finite-stock entries are stored; defaults stay in JSON. */
    private readonly stock = new Map<string, Map<string, number>>();

    constructor(registry: MerchantRegistry, customer: MerchantCustomer, onEvent?: (event: MerchantEvent) => void) {
        this.registry = registry;
        this.customer = customer;
        this.onEvent = onEvent;
    }

    public get isActive(): boolean { return this.session !== undefined; }

    public open(request: DialogueMerchantRequest): boolean {
        if (this.isActive || this.transacting) return false;
        const merchant = this.registry.validateRequest(request);
        this.session = { merchant, mode: request.mode, selectedIndex: 0, quantity: 1, confirming: false, message: "" };
        return true;
    }

    public close(): void {
        if (!this.transacting) this.session = undefined;
    }

    public getStock(merchantId: string, itemId: string): number | null {
        const offer = this.registry.get(merchantId).offers.find(row => row.itemId === itemId);
        if (!offer) throw new Error(`Merchant "${merchantId}" has no offer for "${itemId}".`);
        return this.stock.get(merchantId)?.get(itemId) ?? offer.stock;
    }

    /**
     * Save stock separately from immutable catalog definitions. Restore it alongside the
     * player's existing inventory and wallet when implementing save/load.
     */
    public exportStock(): Record<string, Record<string, number>> {
        return Object.fromEntries([...this.stock.entries()].map(([id, values]) => [id, Object.fromEntries(values)]));
    }

    public restoreStock(data: unknown): void {
        if (this.isActive || this.transacting) throw new Error("Cannot restore stock during an active shop.");
        if (typeof data !== "object" || data === null || Array.isArray(data)) throw new Error("Invalid merchant stock snapshot.");
        const next = new Map<string, Map<string, number>>();
        for (const [merchantId, raw] of Object.entries(data)) {
            const merchant = this.registry.get(merchantId);
            if (typeof raw !== "object" || raw === null || Array.isArray(raw)) throw new Error("Invalid merchant stock entries.");
            const values = new Map<string, number>();
            for (const [itemId, quantity] of Object.entries(raw)) {
                const offer = merchant.offers.find(o => o.itemId === itemId);
                if (!offer || offer.stock === null || offer.buyPrice === undefined || typeof quantity !== "number" || !validAmount(quantity)) {
                    throw new Error(`Invalid stock snapshot entry: ${merchantId}/${itemId}.`);
                }
                values.set(itemId, quantity);
            }
            next.set(merchantId, values);
        }
        this.stock.clear();
        for (const [id, values] of next) this.stock.set(id, values);
    }

    public get view(): MerchantView | undefined {
        const s = this.session;
        if (!s) return undefined;
        const rows = this.rows(s);
        const row = rows[s.selectedIndex];
        return {
            merchantId: s.merchant.id, name: s.merchant.name, mode: s.mode,
            gold: this.customer.getGold(), rows, selectedIndex: s.selectedIndex,
            quantity: s.quantity, total: row ? row.unitPrice * s.quantity : 0,
            confirming: s.confirming, message: s.message,
        };
    }

    public update(input: DialogueInput): void {
        const s = this.session;
        if (!s || this.transacting) return;
        // Exactly one action per frame; confirm + interact may share a key binding.
        if (input.wasPressed("cancel")) { this.back(); return; }
        if (input.wasPressed("confirm") || input.wasPressed("interact")) { this.confirm(); return; }
        if (s.confirming) return;
        if (input.wasPressed("moveUp")) this.moveSelection(-1);
        else if (input.wasPressed("moveDown")) this.moveSelection(1);
        else if (input.wasPressed("moveLeft")) this.changeQuantity(-1);
        else if (input.wasPressed("moveRight")) this.changeQuantity(1);
    }

    public moveSelection(offset: -1 | 1): void {
        const s = this.session;
        if (!s || s.confirming || this.transacting) return;
        const count = this.rows(s).length;
        if (!count) return;
        s.selectedIndex = (s.selectedIndex + offset + count) % count;
        s.quantity = 1;
        s.message = "";
    }

    public changeQuantity(offset: -1 | 1): void {
        const s = this.session;
        if (!s || s.confirming || this.transacting || s.mode === "rest") return;
        const row = this.rows(s)[s.selectedIndex];
        if (!row) return;
        const maximum = Math.max(1, Math.min(MAX_QUANTITY, row.available ?? MAX_QUANTITY));
        s.quantity = Math.max(1, Math.min(maximum, s.quantity + offset));
        s.message = "";
    }

    /** First press previews a transaction; second press validates and commits it. */
    public confirm(): void {
        const s = this.session;
        if (!s || this.transacting) return;
        const row = this.rows(s)[s.selectedIndex];
        if (!row) { s.message = "Nothing available."; s.confirming = false; return; }
        const total = row.unitPrice * s.quantity;
        const failure = this.check(s, row, total);
        if (failure) { s.message = failure; s.confirming = false; return; }
        if (!s.confirming) {
            s.confirming = true;
            s.message = "";
            return;
        }

        this.transacting = true;
        s.confirming = false;
        let event: MerchantEvent | undefined;
        try {
            let result: TradeResult;
            if (s.mode === "rest") {
                const service = s.merchant.services.find(service => service.id === row.id)!;
                result = this.customer.rest(service, total);
            } else {
                result = s.mode === "buy"
                    ? this.customer.purchase(row.id, s.quantity, total)
                    : this.customer.sell(row.id, s.quantity, total);
            }
            s.message = result.message;
            if (!result.ok) return;
            if (s.mode !== "rest") {
                const offer = s.merchant.offers.find(offer => offer.itemId === row.id)!;
                this.updateStock(s.merchant.id, offer, s.mode === "buy" ? -s.quantity : s.quantity);
            }
            // Capture quantity before resetting it for the next transaction.
            event = {
                type: "transaction", merchantId: s.merchant.id, mode: s.mode,
                itemOrServiceId: row.id, quantity: s.quantity, total,
            };
            s.quantity = 1;
        } finally { this.transacting = false; }
        if (event) {
            try { this.onEvent?.(event); }
            catch (error) { console.error("Merchant event listener failed:", error); }
        }
    }

    public back(): void {
        const s = this.session;
        if (!s || this.transacting) return;
        if (s.confirming) {
            s.confirming = false;
            s.message = "Transaction cancelled.";
        } else this.close();
    }

    private rows(s: Session): MerchantRow[] {
        if (s.mode === "rest") {
            return s.merchant.services.map(service => ({
                id: service.id, name: service.name, description: service.description,
                category: "service", unitPrice: service.price, available: 1, owned: null,
            }));
        }
        const rows: MerchantRow[] = [];
        for (const offer of s.merchant.offers) {
            const price = s.mode === "buy" ? offer.buyPrice : offer.sellPrice;
            if (price === undefined) continue;
            const item = this.registry.getItem(offer.itemId);
            const owned = this.customer.getSellableQuantity(item.id);
            rows.push({
                id: item.id, name: item.name, description: item.description,
                category: item.category, unitPrice: price,
                available: s.mode === "buy" ? this.getStock(s.merchant.id, item.id) : owned,
                owned,
            });
        }
        return rows;
    }

    private check(s: Session, row: MerchantRow, total: number): string | undefined {
        const gold = this.customer.getGold();
        if (!validAmount(gold) || !validAmount(total) || !Number.isSafeInteger(s.quantity) || s.quantity < 1 || s.quantity > MAX_QUANTITY) return "Invalid transaction amount.";
        if (row.available !== null && (!validAmount(row.available) || row.available < s.quantity)) {
            return s.mode === "sell" ? "Not enough sellable items." : "Not enough stock.";
        }
        if (s.mode !== "sell" && gold < total) return "Not enough gold.";
        if (s.mode === "sell") {
            if (!validAmount(gold + total)) return "Gold balance would overflow.";
            const offer = s.merchant.offers.find(offer => offer.itemId === row.id)!;
            const stock = this.getStock(s.merchant.id, row.id);
            if (offer.buyPrice !== undefined && stock !== null && !validAmount(stock + s.quantity)) return "Merchant stock would overflow.";
        }
        return undefined;
    }

    private updateStock(merchantId: string, offer: MerchantOffer, difference: number): void {
        // Sell-only offers are not automatically added to the buy catalog.
        if (offer.buyPrice === undefined || offer.stock === null) return;
        const current = this.getStock(merchantId, offer.itemId)!;
        let entries = this.stock.get(merchantId);
        if (!entries) {
            entries = new Map<string, number>();
            this.stock.set(merchantId, entries);
        }
        entries.set(offer.itemId, current + difference);
    }
}
