import type { Action } from "../../../utils/Types";

export class CallbackAction<TContext> implements Action<TContext> {
    constructor(
        private readonly callback:
            (context: TContext) => void | Promise<void>
    ) {}

    execute(context: TContext): void | Promise<void> {
        return this.callback(context);
    }
}