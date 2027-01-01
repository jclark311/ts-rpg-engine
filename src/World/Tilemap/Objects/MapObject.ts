export interface MapObject {
    id: number;
    name: string;
    type: string;
    layer: string;

    x: number;
    y: number;

    width: number;
    height: number;

    rotation: number;

    properties: Readonly<Record<string, unknown>>;
}