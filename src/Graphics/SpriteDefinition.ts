export interface SpriteDefinition {
    id: string;
    image: string;

    frameWidth: number;
    frameHeight: number;

    animationSet: string;

    scale?: number;
}