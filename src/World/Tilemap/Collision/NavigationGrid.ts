export interface NavigationGrid {
    readonly width: number;
    readonly height: number;

    isWalkable(x: number, y: number): boolean;

    getMovementCost(x: number, y: number): number;
}