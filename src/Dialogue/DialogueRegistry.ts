import type { DialogueChoice, DialogueDefinition, DialogueNode } from "./DialogueTypes";

function object(value: unknown, path: string): Record<string, unknown> {
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
        throw new Error(`Dialogue: ${path} must be an object.`);
    }
    return value as Record<string, unknown>;
}

function string(value: unknown, path: string): string {
    if (typeof value !== "string" || !value.trim()) {
        throw new Error(`Dialogue: ${path} must be a non-empty string.`);
    }
    return value;
}

function optionalString(value: unknown, path: string): string | undefined {
    return value === undefined ? undefined : string(value, path);
}

function destination(value: unknown, path: string): string | null {
    return value === null ? null : string(value, path);
}

/** Parse and validate JSON before allowing the game to start. */
export function parseDialogue(raw: unknown): DialogueDefinition {
    const data = object(raw, "definition");
    const id = string(data.id, "id");
    const root = `"${id}"`;
    const startNode = string(data.startNode, `${root}.startNode`);
    const defaultSpeakerId = string(data.defaultSpeakerId, `${root}.defaultSpeakerId`);
    const speakers: Record<string, string> = Object.create(null);
    const nodes: Record<string, DialogueNode> = Object.create(null);
    for (const [key, value] of Object.entries(object(data.speakers, `${root}.speakers`))) {
        speakers[string(key, "speaker id")] = string(value, `${root}.speakers.${key}`);
    }

    for (const [key, value] of Object.entries(object(data.nodes, `${root}.nodes`))) {
        const path = `${root}.nodes.${key}`;
        string(key, "node id");
        const node = object(value, path);
        const speakerId = optionalString(node.speakerId, `${path}.speakerId`);
        const parsed: DialogueNode = {
            text: string(node.text, `${path}.text`),
            ...(speakerId === undefined ? {} : { speakerId }),
        };
        if (node.next !== undefined) {
            parsed.next = destination(node.next, `${path}.next`);
        }
        if (node.choices !== undefined) {
            if (!Array.isArray(node.choices) || node.choices.length === 0) {
                throw new Error(`Dialogue: ${path}.choices must be a non-empty array.`);
            }
            if (node.next !== undefined) {
                throw new Error(`Dialogue: ${path} cannot contain both next and choices.`);
            }
            const ids = new Set<string>();
            const choices: DialogueChoice[] = node.choices.map((value: unknown, i: number) => {
                const choicePath = `${path}.choices[${i}]`;
                const choice = object(value, choicePath);
                const choiceId = string(choice.id, `${choicePath}.id`);
                if (ids.has(choiceId)) throw new Error(`Dialogue: duplicate choice "${choiceId}" in ${path}.`);
                ids.add(choiceId);
                const action = optionalString(choice.action, `${choicePath}.action`);
                return Object.freeze({
                    id: choiceId,
                    text: string(choice.text, `${choicePath}.text`),
                    next: destination(choice.next, `${choicePath}.next`),
                    ...(action === undefined ? {} : { action }),
                });
            });
            parsed.choices = Object.freeze(choices);
        }
        nodes[key] = Object.freeze(parsed);
    }

    const checkNode = (target: string, from: string) => {
        if (!Object.prototype.hasOwnProperty.call(nodes, target)) {
            throw new Error(`Dialogue "${id}": node "${target}" referenced by ${from} was not found.`);
        }
    };
    if (!Object.prototype.hasOwnProperty.call(speakers, defaultSpeakerId)) {
        throw new Error(`Dialogue "${id}": unknown default speaker "${defaultSpeakerId}".`);
    }
    checkNode(startNode, "startNode");
    for (const [key, node] of Object.entries(nodes)) {
        if (node.speakerId && !Object.prototype.hasOwnProperty.call(speakers, node.speakerId)) {
            throw new Error(`Dialogue "${id}": unknown speaker "${node.speakerId}" on "${key}".`);
        }
        if (typeof node.next === "string") checkNode(node.next, key);
        for (const choice of node.choices ?? []) {
            if (choice.next !== null) checkNode(choice.next, `${key}/${choice.id}`);
        }
    }

    return Object.freeze({
        id, startNode, defaultSpeakerId,
        speakers: Object.freeze(speakers),
        nodes: Object.freeze(nodes),
    });
}

export class DialogueRegistry {
    private readonly definitions = new Map<string, DialogueDefinition>();

    public register(raw: unknown): DialogueDefinition {
        const definition = parseDialogue(raw);
        if (this.definitions.has(definition.id)) {
            throw new Error(`Duplicate dialogue: "${definition.id}".`);
        }
        this.definitions.set(definition.id, definition);
        return definition;
    }

    public get(id: string): DialogueDefinition {
        const definition = this.definitions.get(id);
        if (!definition) throw new Error(`Unknown dialogue: "${id}".`);
        return definition;
    }

    public has(id: string): boolean {
        return this.definitions.has(id);
    }

    public async load(url: string): Promise<DialogueDefinition> {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Unable to load dialogue "${url}": HTTP ${response.status}.`);
        }
        return this.register(await response.json());
    }
}
