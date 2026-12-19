export interface Command<TResult = void> {
    execute(): TResult;
}