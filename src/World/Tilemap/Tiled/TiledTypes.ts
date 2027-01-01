export interface TiledProperty {
    name: string;
    type: string;
    value: unknown;
}

export interface TiledTile {
    id: number;
    type?: string;
    class?: string;
    probability?: number;
    properties?: TiledProperty[];
    animation?: TiledAnimationFrame[];
}

export interface TiledTileset {
    name: string;

    tilewidth: number;
    tileheight: number;

    tilecount: number;
    columns: number;

    image: string;

    imagewidth: number;
    imageheight: number;

    margin?: number;
    spacing?: number;

    properties?: TiledProperty[];
    tiles?: TiledTile[];
}

export interface ResolvedTiledTileset {
    readonly firstgid: number;
    readonly definition: TiledTileset;
    readonly image: HTMLImageElement;
}

export interface LoadedTiledMap {
    readonly map: TiledMapData;
    readonly tilesets: ResolvedTiledTileset[];
}

export interface TiledMapData {
    type: "map";
    orientation: string;
    renderorder?: string;
    version?: string | number;
    tiledversion?: string;
    infinite?: boolean;
    width: number;
    height: number;
    tilewidth: number;
    tileheight: number;
    layers: TiledLayer[];
    tilesets: TiledTilesetReference[];
    properties?: TiledProperty[];
    nextlayerid?: number;
    nextobjectid?: number;
    backgroundcolor?: string;
}

export interface TiledAnimationFrame {
    tileid: number;

    /**
     * Frame duration in milliseconds.
     */
    duration: number;
}

export interface EmbeddedTiledTileset extends TiledTileset {
    firstgid: number;
}

export interface ExternalTiledTileset {
    firstgid: number;
    source: string;
}

export type TiledTilesetReference =
    | EmbeddedTiledTileset
    | ExternalTiledTileset;

export interface TiledBaseLayer {
    id: number;
    name: string;
    type: string;
    opacity: number;
    visible: boolean;
    x: number;
    y: number;
    offsetx?: number;
    offsety?: number;
    properties?: TiledProperty[];
}

export interface TiledTileLayer extends TiledBaseLayer {
    type: "tilelayer";
    width: number;
    height: number;
    data: number[];
}

export interface TiledObjectLayer extends TiledBaseLayer {
    type: "objectgroup";
    objects: TiledObject[];
}

export interface TiledGroupLayer extends TiledBaseLayer {
    type: "group";
    layers: TiledLayer[];
}

export interface TiledImageLayer extends TiledBaseLayer {
    type: "imagelayer";
    image: string;
}

export type TiledLayer =
    | TiledTileLayer
    | TiledObjectLayer
    | TiledGroupLayer
    | TiledImageLayer;

export interface TiledObject {
    id: number;
    name: string;
    type?: string;
    class?: string;
    x: number;
    y: number;
    width: number;
    height: number;
    rotation: number;
    visible: boolean;
    point?: boolean;
    gid?: number;
    properties?: TiledProperty[];
}

export interface TiledTileDefinition {
    id: number;
    type?: string;
    class?: string;
    properties?: TiledProperty[];
    animation?: TiledAnimationFrame[];
}