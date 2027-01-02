/** Compatible with the existing DialogueTriggerService.start(request) contract. */
export interface DialogueRequest {
    dialogueId: string;
    speakerId?: string;
    startNode?: string;
}

export interface DialogueMerchantRequest {
    shopId: string;
    mode: "buy" | "sell" | "rest";
}

/** The dialogue system knows only the modal contract, not merchant implementation. */
export interface DialogueMerchantPort {
    readonly isActive: boolean;
    open(request: DialogueMerchantRequest): boolean;
    update(input: DialogueInput): void;
    close(): void;
}

export interface DialogueChoice {
    id: string;
    text: string;
    next: string | null;
    /** Optional domain action. The game decides what it means. */
    action?: string;
    /** Open a merchant modal; next is visited after returning from the shop. */
    merchant?: DialogueMerchantRequest;
}

export interface DialogueNode {
    text: string;
    speakerId?: string;
    next?: string | null;
    choices?: readonly DialogueChoice[];
}

export interface DialogueDefinition {
    id: string;
    startNode: string;
    defaultSpeakerId: string;
    speakers: Readonly<Record<string, string>>;
    nodes: Readonly<Record<string, DialogueNode>>;
}

export type DialogueEvent =
    | { type: "started"; request: DialogueRequest }
    | { type: "node"; dialogueId: string; nodeId: string }
    | { type: "choice"; dialogueId: string; nodeId: string; choiceId: string }
    | { type: "action"; dialogueId: string; nodeId: string; action: string }
    | { type: "ended"; dialogueId: string; reason: "completed" | "cancelled" };

export interface DialogueView {
    dialogueId: string;
    nodeId: string;
    speaker: string;
    text: string;
    revealing: boolean;
    page: number;
    pageCount: number;
    choices: readonly DialogueChoice[];
    selectedIndex: number;
    canChoose: boolean;
    hasNext: boolean;
    notice?: string;
}

/** Structural subset of the existing InputManager/ActionInput. */
export interface DialogueInput {
    wasPressed(action: "moveUp" | "moveDown" | "moveLeft" | "moveRight" | "confirm" | "cancel" | "interact"): boolean;
}

export type DialoguePaginator = (text: string) => readonly string[];







// /** Compatible with the existing DialogueTriggerService.start(request) contract. */
// export interface DialogueRequest {
//     dialogueId: string;
//     speakerId?: string;
//     startNode?: string;
// }

// export interface DialogueChoice {
//     id: string;
//     text: string;
//     next: string | null;
//     /** Optional domain action. The game decides what it means. */
//     action?: string;
// }

// export interface DialogueNode {
//     text: string;
//     speakerId?: string;
//     next?: string | null;
//     choices?: readonly DialogueChoice[];
// }

// export interface DialogueDefinition {
//     id: string;
//     startNode: string;
//     defaultSpeakerId: string;
//     speakers: Readonly<Record<string, string>>;
//     nodes: Readonly<Record<string, DialogueNode>>;
// }

// export type DialogueEvent =
//     | { type: "started"; request: DialogueRequest }
//     | { type: "node"; dialogueId: string; nodeId: string }
//     | { type: "choice"; dialogueId: string; nodeId: string; choiceId: string }
//     | { type: "action"; dialogueId: string; nodeId: string; action: string }
//     | { type: "ended"; dialogueId: string; reason: "completed" | "cancelled" };

// export interface DialogueView {
//     dialogueId: string;
//     nodeId: string;
//     speaker: string;
//     text: string;
//     revealing: boolean;
//     page: number;
//     pageCount: number;
//     choices: readonly DialogueChoice[];
//     selectedIndex: number;
//     canChoose: boolean;
//     hasNext: boolean;
// }

// /** Structural subset of the existing InputManager/ActionInput. */
// export interface DialogueInput {
//     wasPressed(action: "moveUp" | "moveDown" | "confirm" | "cancel" | "interact"): boolean;
// }

// export type DialoguePaginator = (text: string) => readonly string[];
