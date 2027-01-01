export type CombatActionStatus =
    | "success"
    | "failure"
    | "skipped"
    | "partial";

export interface CombatResult {
    readonly actionId: string;
    readonly status: CombatActionStatus;

    readonly message?: string;
    readonly damage?: number;
    readonly healing?: number;
    readonly critical?: boolean;

    readonly children?: readonly CombatResult[];
}

export function succeeded(result: CombatResult): boolean {
    return result.status === "success";
}

export function combineResults(
    actionId: string,
    children: readonly CombatResult[]
): CombatResult {

    const successes = children.filter(
        result => result.status === "success"
    ).length;

    const failures = children.filter(
        result => result.status === "failure"
    ).length;

    const partials = children.filter(
        result => result.status === "partial"
    ).length;

    let status: CombatActionStatus;

    if (partials > 0 || (successes > 0 && failures > 0)) {
        status = "partial";
    } else if (failures > 0) {
        status = "failure";
    } else if (successes > 0) {
        status = "success";
    } else {
        status = "skipped";
    }

    return {
        actionId,
        status,
        damage: children.reduce(
            (total, result) => total + (result.damage ?? 0),
            0
        ),
        healing: children.reduce(
            (total, result) => total + (result.healing ?? 0),
            0
        ),
        children
    };
}