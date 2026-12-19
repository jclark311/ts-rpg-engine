import type { Command } from "./Command";

// Or execute it through a generic Invoker:
export class CommandInvoker {
    execute<T>(command: Command<T>): T {
        return command.execute();
    }
}