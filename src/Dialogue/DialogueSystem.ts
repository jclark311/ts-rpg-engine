import { DialogueRegistry } from "./DialogueRegistry";
import type {
    DialogueDefinition, DialogueEvent, DialogueInput, DialogueNode,
    DialoguePaginator, DialogueRequest, DialogueView, DialogueMerchantPort,
} from "./DialogueTypes";

interface Session {
    request: DialogueRequest;
    definition: DialogueDefinition;
    nodeId: string;
    node: DialogueNode;
    pages: readonly string[];
    pageIndex: number;
    glyphs: string[];
    revealed: number;
    selectedIndex: number;
    merchantReturn: { next: string | null } | undefined;
    notice: string;
}

export interface DialogueSystemOptions {
    charactersPerSecond?: number;
    paginate?: DialoguePaginator;
    onEvent?: (event: DialogueEvent) => void;
    merchant?: DialogueMerchantPort;
    /** Optional resolver for a runtime NPC name. ID is NOT assumed to be its spawn name. */
    resolveSpeakerName?: (speakerId: string) => string | undefined;
}

/**
 * A dialogue session is independent of Tiled, rendering, combat and movement.
 * Its public start(request) method implements the existing trigger service structurally.
 */
export class DialogueSystem {
    private session: Session | undefined;
    private readonly registry: DialogueRegistry;
    private readonly options: DialogueSystemOptions;
    private readonly charactersPerSecond: number;

    constructor(registry: DialogueRegistry, options: DialogueSystemOptions = {}) {
        this.registry = registry;
        this.options = options;
        this.charactersPerSecond = options.charactersPerSecond ?? 45;
        if (!Number.isFinite(this.charactersPerSecond) || this.charactersPerSecond < 0) {
            throw new Error("charactersPerSecond must be finite and non-negative.");
        }
    }

    public get isActive(): boolean {
        return this.session !== undefined;
    }

    public start(request: DialogueRequest): boolean {
        if (this.session || this.options.merchant?.isActive) return false;
        const definition = this.registry.get(request.dialogueId);
        const nodeId = request.startNode ?? definition.startNode;
        const node = this.getNode(definition, nodeId);
        const session: Session = {
            request: { ...request },
            definition, nodeId, node,
            pages: [], pageIndex: 0, glyphs: [], revealed: 0, selectedIndex: 0,
            merchantReturn: undefined, notice: "",
        };
        this.prepareNode(session, nodeId, node);
        this.session = session;
        this.emit({ type: "started", request: { ...session.request } });
        this.emit({ type: "node", dialogueId: definition.id, nodeId });
        return true;
    }

    public get view(): DialogueView | undefined {
        const s = this.session;
        if (!s || s.merchantReturn) return undefined;
        const speakerId = s.node.speakerId ?? s.request.speakerId ?? s.definition.defaultSpeakerId;
        const speaker = this.options.resolveSpeakerName?.(speakerId) ||
            s.definition.speakers[speakerId] || speakerId;
        const revealing = s.revealed < s.glyphs.length;
        const lastPage = s.pageIndex === s.pages.length - 1;
        const choices = s.node.choices ?? [];
        return {
            dialogueId: s.definition.id,
            nodeId: s.nodeId,
            speaker,
            text: s.glyphs.slice(0, Math.floor(s.revealed)).join(""),
            revealing,
            page: s.pageIndex + 1,
            pageCount: s.pages.length,
            choices,
            selectedIndex: s.selectedIndex,
            canChoose: !revealing && lastPage && choices.length > 0,
            hasNext: !lastPage || typeof s.node.next === "string",
            ...(s.notice ? { notice: s.notice } : {}),
        };
    }

    public update(deltaTime: number, input: DialogueInput): void {
        const s = this.session;
        if (!s) return;
        if (s.merchantReturn) {
            const merchant = this.options.merchant;
            if (merchant?.isActive) merchant.update(input);
            // Merchant consumes the entire frame even when cancel returns to dialogue.
            if (!merchant?.isActive && this.session === s && s.merchantReturn) {
                const next = s.merchantReturn.next;
                s.merchantReturn = undefined;
                this.goTo(s, next);
            }
            return;
        }
        if (Number.isFinite(deltaTime) && deltaTime > 0) {
            s.revealed = Math.min(s.glyphs.length, s.revealed + deltaTime * this.charactersPerSecond);
        }
        // Each tick handles at most one intention. No repeating from held keys.
        if (input.wasPressed("cancel")) {
            this.cancel();
            return;
        }
        if (input.wasPressed("confirm") || input.wasPressed("interact")) {
            this.advance();
            return;
        }
        if (this.view?.canChoose) {
            if (input.wasPressed("moveUp")) this.moveSelection(-1);
            else if (input.wasPressed("moveDown")) this.moveSelection(1);
        }
    }

    public moveSelection(offset: -1 | 1): void {
        const s = this.session;
        if (!s || !this.view?.canChoose) return;
        const count = s.node.choices?.length ?? 0;
        s.selectedIndex = (s.selectedIndex + offset + count) % count;
        s.notice = "";
    }

    /** Finish revealing, turn the page, select the choice, or follow next. */
    public advance(): boolean {
        const s = this.session;
        if (!s || s.merchantReturn) return false;
        if (s.revealed < s.glyphs.length) {
            s.revealed = s.glyphs.length;
            return true;
        }
        if (s.pageIndex + 1 < s.pages.length) {
            this.preparePage(s, s.pageIndex + 1);
            return true;
        }

        const choice = s.node.choices?.[s.selectedIndex];
        if (choice) {
            return this.choose(choice.id);
        }
        this.goTo(s, s.node.next ?? null);
        return true;
    }

    /** Also useful for a future mouse/controller/UIManager adapter. */
    public choose(choiceId: string): boolean {
        const s = this.session;
        if (!s || !this.view?.canChoose) return false;
        const choice = s.node.choices?.find(item => item.id === choiceId);
        if (!choice) return false;
        const dialogueId = s.definition.id;
        const nodeId = s.nodeId;
        if (choice.merchant) {
            // Keep the current dialogue alive. Only the child shop receives input.
            const merchant = this.options.merchant;
            try {
                if (!merchant || !merchant.open(choice.merchant)) {
                    s.notice = "The merchant is unavailable.";
                    return false;
                }
                s.merchantReturn = { next: choice.next };
                s.notice = "";
                this.emit({ type: "choice", dialogueId, nodeId, choiceId });
                return true;
            } catch (error) {
                s.notice = "The merchant could not open.";
                console.error("Unable to open merchant:", error);
                return false;
            }
        }
        // Commit the transition first, then report choice/action before node/end.
        // This ensures that even a choice which closes the session emits its action.
        this.goTo(s, choice.next, () => {
            this.emit({ type: "choice", dialogueId, nodeId, choiceId });
            if (choice.action) {
                this.emit({ type: "action", dialogueId, nodeId, action: choice.action });
            }
        });
        return true;
    }

    public cancel(): boolean {
        if (!this.session) return false;
        if (this.session.merchantReturn) this.options.merchant?.close();
        this.finish("cancelled");
        return true;
    }

    private getNode(definition: DialogueDefinition, nodeId: string): DialogueNode {
        if (!Object.prototype.hasOwnProperty.call(definition.nodes, nodeId)) {
            throw new Error(`Dialogue "${definition.id}": unknown node "${nodeId}".`);
        }
        return definition.nodes[nodeId]!;
    }

    private prepareNode(s: Session, nodeId: string, node: DialogueNode): void {
        const pages = this.options.paginate?.(node.text) ?? [node.text];
        s.nodeId = nodeId;
        s.node = node;
        s.pages = pages.length ? [...pages] : [node.text];
        s.selectedIndex = 0;
        s.notice = "";
        this.preparePage(s, 0);
    }

    private preparePage(s: Session, pageIndex: number): void {
        s.pageIndex = pageIndex;
        s.glyphs = Array.from(s.pages[pageIndex]!);
        s.revealed = this.charactersPerSecond === 0 ? s.glyphs.length : 0;
    }

    private goTo(s: Session, next: string | null, beforeNotify?: () => void): void {
        if (next === null) {
            this.session = undefined;
            beforeNotify?.();
            this.emit({ type: "ended", dialogueId: s.definition.id, reason: "completed" });
            return;
        }
        this.prepareNode(s, next, this.getNode(s.definition, next));
        beforeNotify?.();
        this.emit({ type: "node", dialogueId: s.definition.id, nodeId: next });
    }

    private finish(reason: "completed" | "cancelled"): void {
        const dialogueId = this.session!.definition.id;
        this.session = undefined;
        this.emit({ type: "ended", dialogueId, reason });
    }

    private emit(event: DialogueEvent): void {
        // Optional observers are not allowed to break the dialogue session.
        try { this.options.onEvent?.(event); }
        catch (error) { console.error("Dialogue event listener failed:", error); }
    }
}


// import { DialogueRegistry } from "./DialogueRegistry";
// import type {
//     DialogueDefinition, DialogueEvent, DialogueInput, DialogueNode,
//     DialoguePaginator, DialogueRequest, DialogueView, DialogueMerchantPort,
// } from "./DialogueTypes";

// interface Session {
//     request: DialogueRequest;
//     definition: DialogueDefinition;
//     nodeId: string;
//     node: DialogueNode;
//     pages: readonly string[];
//     pageIndex: number;
//     glyphs: string[];
//     revealed: number;
//     selectedIndex: number;
//     merchantReturn: { next: string | null } | undefined;
//     notice: string;
// }

// export interface DialogueSystemOptions {
//     charactersPerSecond?: number;
//     paginate?: DialoguePaginator;
//     onEvent?: (event: DialogueEvent) => void;
//     merchant?: DialogueMerchantPort;
//     /** Optional resolver for a runtime NPC name. ID is NOT assumed to be its spawn name. */
//     resolveSpeakerName?: (speakerId: string) => string | undefined;
// }

// /**
//  * A dialogue session is independent of Tiled, rendering, combat and movement.
//  * Its public start(request) method implements the existing trigger service structurally.
//  */
// export class DialogueSystem {
//     private session: Session | undefined;
//     private readonly registry: DialogueRegistry;
//     private readonly options: DialogueSystemOptions;
//     private readonly charactersPerSecond: number;

//     constructor(registry: DialogueRegistry, options: DialogueSystemOptions = {}) {
//         this.registry = registry;
//         this.options = options;
//         this.charactersPerSecond = options.charactersPerSecond ?? 45;
//         if (!Number.isFinite(this.charactersPerSecond) || this.charactersPerSecond < 0) {
//             throw new Error("charactersPerSecond must be finite and non-negative.");
//         }
//     }

//     public get isActive(): boolean {
//         return this.session !== undefined;
//     }

//     public start(request: DialogueRequest): boolean {
//         if (this.session) return false;
//         const definition = this.registry.get(request.dialogueId);
//         const nodeId = request.startNode ?? definition.startNode;
//         const node = this.getNode(definition, nodeId);
//         const session: Session = {
//             request: { ...request },
//             definition, nodeId, node,
//             pages: [], pageIndex: 0, glyphs: [], revealed: 0, selectedIndex: 0,
//             merchantReturn: undefined, notice: "",
//         };
//         this.prepareNode(session, nodeId, node);
//         this.session = session;
//         this.emit({ type: "started", request: { ...session.request } });
//         this.emit({ type: "node", dialogueId: definition.id, nodeId });
//         return true;
//     }

//     public get view(): DialogueView | undefined {
//         const s = this.session;
//         if (!s) return undefined;
//         const speakerId = s.node.speakerId ?? s.request.speakerId ?? s.definition.defaultSpeakerId;
//         const speaker = this.options.resolveSpeakerName?.(speakerId) ||
//             s.definition.speakers[speakerId] || speakerId;
//         const revealing = s.revealed < s.glyphs.length;
//         const lastPage = s.pageIndex === s.pages.length - 1;
//         const choices = s.node.choices ?? [];
//         return {
//             dialogueId: s.definition.id,
//             nodeId: s.nodeId,
//             speaker,
//             text: s.glyphs.slice(0, Math.floor(s.revealed)).join(""),
//             revealing,
//             page: s.pageIndex + 1,
//             pageCount: s.pages.length,
//             choices,
//             selectedIndex: s.selectedIndex,
//             canChoose: !revealing && lastPage && choices.length > 0,
//             hasNext: !lastPage || typeof s.node.next === "string",
//         };
//     }

//     public update(deltaTime: number, input: DialogueInput): void {
//         const s = this.session;
//         if (!s) return;
//         if (Number.isFinite(deltaTime) && deltaTime > 0) {
//             s.revealed = Math.min(s.glyphs.length, s.revealed + deltaTime * this.charactersPerSecond);
//         }
//         // Each tick handles at most one intention. No repeating from held keys.
//         if (input.wasPressed("cancel")) {
//             this.cancel();
//             return;
//         }
//         if (input.wasPressed("confirm") || input.wasPressed("interact")) {
//             this.advance();
//             return;
//         }
//         if (this.view?.canChoose) {
//             if (input.wasPressed("moveUp")) this.moveSelection(-1);
//             else if (input.wasPressed("moveDown")) this.moveSelection(1);
//         }
//     }

//     public moveSelection(offset: -1 | 1): void {
//         const s = this.session;
//         if (!s || !this.view?.canChoose) return;
//         const count = s.node.choices?.length ?? 0;
//         s.selectedIndex = (s.selectedIndex + offset + count) % count;
//     }

//     /** Finish revealing, turn the page, select the choice, or follow next. */
//     public advance(): boolean {
//         const s = this.session;
//         if (!s) return false;
//         if (s.revealed < s.glyphs.length) {
//             s.revealed = s.glyphs.length;
//             return true;
//         }
//         if (s.pageIndex + 1 < s.pages.length) {
//             this.preparePage(s, s.pageIndex + 1);
//             return true;
//         }

//         const choice = s.node.choices?.[s.selectedIndex];
//         if (choice) {
//             return this.choose(choice.id);
//         }
//         this.goTo(s, s.node.next ?? null);
//         return true;
//     }

//     /** Also useful for a future mouse/controller/UIManager adapter. */
//     public choose(choiceId: string): boolean {
//         const s = this.session;
//         if (!s || !this.view?.canChoose) return false;
//         const choice = s.node.choices?.find(item => item.id === choiceId);
//         if (!choice) return false;
//         const dialogueId = s.definition.id;
//         const nodeId = s.nodeId;
//         // Commit the transition first, then report choice/action before node/end.
//         // This ensures that even a choice which closes the session emits its action.
//         this.goTo(s, choice.next, () => {
//             this.emit({ type: "choice", dialogueId, nodeId, choiceId });
//             if (choice.action) {
//                 this.emit({ type: "action", dialogueId, nodeId, action: choice.action });
//             }
//         });
//         return true;
//     }

//     public cancel(): boolean {
//         if (!this.session) return false;
//         this.finish("cancelled");
//         return true;
//     }

//     private getNode(definition: DialogueDefinition, nodeId: string): DialogueNode {
//         if (!Object.prototype.hasOwnProperty.call(definition.nodes, nodeId)) {
//             throw new Error(`Dialogue "${definition.id}": unknown node "${nodeId}".`);
//         }
//         return definition.nodes[nodeId]!;
//     }

//     private prepareNode(s: Session, nodeId: string, node: DialogueNode): void {
//         const pages = this.options.paginate?.(node.text) ?? [node.text];
//         s.nodeId = nodeId;
//         s.node = node;
//         s.pages = pages.length ? [...pages] : [node.text];
//         s.selectedIndex = 0;
//         this.preparePage(s, 0);
//     }

//     private preparePage(s: Session, pageIndex: number): void {
//         s.pageIndex = pageIndex;
//         s.glyphs = Array.from(s.pages[pageIndex]!);
//         s.revealed = this.charactersPerSecond === 0 ? s.glyphs.length : 0;
//     }

//     private goTo(s: Session, next: string | null, beforeNotify?: () => void): void {
//         if (next === null) {
//             this.session = undefined;
//             beforeNotify?.();
//             this.emit({ type: "ended", dialogueId: s.definition.id, reason: "completed" });
//             return;
//         }
//         this.prepareNode(s, next, this.getNode(s.definition, next));
//         beforeNotify?.();
//         this.emit({ type: "node", dialogueId: s.definition.id, nodeId: next });
//     }

//     private finish(reason: "completed" | "cancelled"): void {
//         const dialogueId = this.session!.definition.id;
//         this.session = undefined;
//         this.emit({ type: "ended", dialogueId, reason });
//     }

//     private emit(event: DialogueEvent): void {
//         // Optional observers are not allowed to break the dialogue session.
//         try { this.options.onEvent?.(event); }
//         catch (error) { console.error("Dialogue event listener failed:", error); }
//     }
// }
