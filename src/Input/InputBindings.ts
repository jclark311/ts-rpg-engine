import { InputAction } from "./InputAction";

export type InputBindings = Readonly<
    Record<InputAction, readonly string[]>
>;

export const DefaultInputBindings: InputBindings = {
    [InputAction.MoveUp]: [
        "ArrowUp",
        "KeyW"
    ],

    [InputAction.MoveDown]: [
        "ArrowDown",
        "KeyS"
    ],

    [InputAction.MoveLeft]: [
        "ArrowLeft",
        "KeyA"
    ],

    [InputAction.MoveRight]: [
        "ArrowRight",
        "KeyD"
    ],

    [InputAction.Interact]: ["KeyE"],
    [InputAction.Confirm]: ["Enter", "Space"],
    [InputAction.Cancel]: ["Escape"],
    [InputAction.OpenMenu]: ["KeyM"],
    [InputAction.OpenInventory]: ["KeyI"]
};