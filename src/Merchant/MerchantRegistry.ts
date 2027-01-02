import type { DialogueDefinition, DialogueMerchantRequest } from "../Dialogue/DialogueTypes";
import type { MerchantDefinition, MerchantItem, MerchantOffer, RestService, ItemCategory } from "./MerchantTypes";

function object(value: unknown, label: string): Record<string, unknown> {
    if (value === null || typeof value !== "object" || Array.isArray(value)) throw new Error(`Merchant: ${label} must be an object.`);
    return value as Record<string, unknown>;
}
function string(value: unknown, label: string): string {
    if (typeof value !== "string" || !value.trim()) throw new Error(`Merchant: ${label} must be a non-empty string.`);
    return value;
}
function integer(value: unknown, label: string): number {
    if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0) throw new Error(`Merchant: ${label} must be a nonnegative safe integer.`);
    return value;
}
function array(value: unknown, label: string): unknown[] {
    if (!Array.isArray(value)) throw new Error(`Merchant: ${label} must be an array.`);
    return value;
}
const categories = new Set<string>(["weapon", "armor", "consumable", "material", "misc"]);

export class MerchantRegistry {
    private items = new Map<string, MerchantItem>();
    private merchants = new Map<string, MerchantDefinition>();
    private loaded = false;

    /** One catalog per game context. Validate into local maps before publishing. */
    public register(raw: unknown): void {
        if (this.loaded) throw new Error("Merchant catalog is already loaded.");
        const root = object(raw, "catalog");
        const items = new Map<string, MerchantItem>();
        const merchants = new Map<string, MerchantDefinition>();

        for (const value of array(root.items, "items")) {
            const row = object(value, "item");
            const id = string(row.id, "item.id");
            if (items.has(id)) throw new Error(`Duplicate merchant item "${id}".`);
            const category = string(row.category, `${id}.category`);
            if (!categories.has(category)) throw new Error(`Unknown item category "${category}".`);
            items.set(id, Object.freeze({
                id, name: string(row.name, `${id}.name`), category: category as ItemCategory,
                description: string(row.description, `${id}.description`),
            }));
        }

        for (const value of array(root.merchants, "merchants")) {
            const row = object(value, "merchant");
            const id = string(row.id, "merchant.id");
            if (merchants.has(id)) throw new Error(`Duplicate merchant "${id}".`);
            const offered = new Set<string>();
            const serviceIds = new Set<string>();
            const offers: MerchantOffer[] = array(row.offers ?? [], `${id}.offers`).map(value => {
                const offer = object(value, "offer");
                const itemId = string(offer.itemId, `${id}.itemId`);
                if (!items.has(itemId)) throw new Error(`Merchant "${id}": unknown item "${itemId}".`);
                if (offered.has(itemId)) throw new Error(`Merchant "${id}": duplicate offer "${itemId}".`);
                offered.add(itemId);
                const buyPrice = offer.buyPrice === undefined ? undefined : integer(offer.buyPrice, "buyPrice");
                const sellPrice = offer.sellPrice === undefined ? undefined : integer(offer.sellPrice, "sellPrice");
                if (buyPrice === undefined && sellPrice === undefined) throw new Error(`Merchant "${id}": offer must have a buyPrice or sellPrice.`);
                if (buyPrice !== undefined && sellPrice !== undefined && sellPrice > buyPrice) {
                    throw new Error(`Merchant "${id}": sellPrice cannot exceed buyPrice for "${itemId}".`);
                }
                const stock = offer.stock === null || offer.stock === undefined ? null : integer(offer.stock, "stock");
                return Object.freeze({
                    itemId, stock,
                    ...(buyPrice === undefined ? {} : { buyPrice }),
                    ...(sellPrice === undefined ? {} : { sellPrice }),
                });
            });
            const services: RestService[] = array(row.services ?? [], `${id}.services`).map(value => {
                const service = object(value, "service");
                const serviceId = string(service.id, "service.id");
                if (serviceIds.has(serviceId)) throw new Error(`Merchant "${id}": duplicate service "${serviceId}".`);
                serviceIds.add(serviceId);
                if (service.kind !== "rest") throw new Error(`Merchant "${id}": unsupported service kind.`);
                return Object.freeze({
                    id: serviceId, kind: "rest" as const,
                    name: string(service.name, "service.name"),
                    description: string(service.description, "service.description"),
                    price: integer(service.price, "service.price"),
                });
            });
            if (!offers.length && !services.length) throw new Error(`Merchant "${id}" has nothing to offer.`);
            merchants.set(id, Object.freeze({
                id, name: string(row.name, `${id}.name`),
                offers: Object.freeze(offers), services: Object.freeze(services),
            }));
        }
        if (!merchants.size) throw new Error("Merchant catalog has no merchants.");
        this.items = items;
        this.merchants = merchants;
        this.loaded = true;
    }

    public async load(url: string): Promise<void> {
        const response = await fetch(url);
        if (!response.ok) throw new Error(`Unable to load merchant catalog "${url}": HTTP ${response.status}.`);
        this.register(await response.json());
    }

    public getItem(id: string): MerchantItem {
        const item = this.items.get(id);
        if (!item) throw new Error(`Unknown merchant item "${id}".`);
        return item;
    }

    public get(id: string): MerchantDefinition {
        const merchant = this.merchants.get(id);
        if (!merchant) throw new Error(`Unknown merchant "${id}".`);
        return merchant;
    }

    public validateRequest(request: DialogueMerchantRequest): MerchantDefinition {
        const merchant = this.get(request.shopId);
        const available = request.mode === "buy" ? merchant.offers.some(offer => offer.buyPrice !== undefined)
            : request.mode === "sell" ? merchant.offers.some(offer => offer.sellPrice !== undefined)
            : request.mode === "rest" ? merchant.services.length > 0 : false;
        if (!available) throw new Error(`Merchant "${merchant.id}" does not support mode "${request.mode}".`);
        return merchant;
    }

    /** Check dialogue -> merchant links at initialization, not the first conversation. */
    public validateDialogue(definition: DialogueDefinition): void {
        for (const node of Object.values(definition.nodes)) {
            for (const choice of node.choices ?? []) {
                if (choice.merchant) this.validateRequest(choice.merchant);
            }
        }
    }
}
