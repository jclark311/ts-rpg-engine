import { Item } from "./Item";

export class Inventory {
    items: Item[] = [];

    add(item: Item) {
        this.items.push(item);
    }

    remove(item: Item) {
        this.items = this.items.filter(i => i !== item);
    }
}