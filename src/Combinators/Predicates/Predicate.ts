export interface Predicate<T> {
    test(context: T): boolean;
}