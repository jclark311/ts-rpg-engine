import { BehaviorStatus } from "./BehaviorStatus";

export interface Behavior<T> {
    tick(context: T): BehaviorStatus;
    reset(): void;
}