export interface Weight<T> {
    evaluate(context: T): number;
}