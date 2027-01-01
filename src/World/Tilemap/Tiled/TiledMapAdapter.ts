import { Tile } from "../Tile";
import { TileCell } from "../TileCell";
import { TileLayer } from "../TileLayer";
import { Tilemap } from "../Tilemap";
import { TileRegistry } from "../TileRegistry";
import type { MapObject } from "../Objects/MapObject";

import { TiledGid } from "./TiledGid";
import { TiledProperties } from "./TiledProperties";
import type {
    TilemapAdapter
} from "../TilemapFactory";

import type {
    LoadedTiledMap,
    ResolvedTiledTileset,
    TiledLayer,
    TiledTileLayer,
    TiledObjectLayer
} from "./TiledTypes";

interface LayerContext {
    visible: boolean;
    opacity: number;
    offsetX: number;
    offsetY: number;
}

export class TiledMapAdapter
    implements TilemapAdapter<LoadedTiledMap> {

    public adapt(
        id: string,
        resource: LoadedTiledMap
    ): Tilemap {

        const { map, tilesets } = resource;

        const registry = new TileRegistry();

        for (const tileset of tilesets) {
            this.registerTileset(
                tileset,
                registry
            );
        }

        // Debug before processing any tile layers.
        this.debugTileGids(
            map.layers,
            registry
        );

        console.table(
            resource.tilesets.map(tileset => ({
                name: tileset.definition.name,

                firstgid: tileset.firstgid,

                lastgid:
                    tileset.firstgid +
                    tileset.definition.tilecount - 1,

                tilecount:
                    tileset.definition.tilecount
            }))
        );

        console.log(
            `[Tilemap: ${id}] Registered tiles:`,
            registry.size
        );

        const layers: TileLayer[] = [];
        const objects: MapObject[] = [];

        // const { map } = resource;

        this.processLayers(
            map.layers,
            registry,
            layers,
            objects,
            map.tilewidth,
            map.tileheight,
            {
                visible: true,
                opacity: 1,
                offsetX: 0,
                offsetY: 0
            }
        );

        return new Tilemap(
            id,
            {
                width: map.width,
                height: map.height,
                tileWidth: map.tilewidth,
                tileHeight: map.tileheight
            },
            registry,
            layers,
            objects
        );
    }

    private registerTileset(
        resource: ResolvedTiledTileset,
        registry: TileRegistry
    ): void {

        const {
            definition,
            firstgid,
            image
        } = resource;

        const margin = definition.margin ?? 0;
        const spacing = definition.spacing ?? 0;

        const metadata = new Map(
            (definition.tiles ?? []).map(
                tile => [tile.id, tile] as const
            )
        );

        for (
            let localId = 0;
            localId < definition.tilecount;
            localId++
        ) {

            const gid = firstgid + localId;

            const tileMetadata = metadata.get(localId);

            const properties = new TiledProperties([
                ...(definition.properties ?? []),
                ...(tileMetadata?.properties ?? [])
            ]);

            const column = localId % definition.columns;

            const row = Math.floor(
                localId / definition.columns
            );

            const sourceX = margin + column * (
                definition.tilewidth + spacing
            );

            const sourceY = margin + row * (
                definition.tileheight + spacing
            );

            registry.register(
                new Tile({
                    gid,
                    localId,
                    tileset: definition.name,

                    source: {
                        image,
                        x: sourceX,
                        y: sourceY,
                        width: definition.tilewidth,
                        height: definition.tileheight
                    },

                    walkable: properties.getBoolean(
                        "walkable", true
                    ),

                    movementCost: Math.max(
                        1,
                        properties.getNumber(
                            "movementCost", 1
                        )
                    ),

                    terrain: properties.getString(
                        "terrain", "normal"
                    ),

                    damage: properties.getNumber(
                        "damage", 0
                    ),

                    blocksSight: properties.getBoolean(
                        "blocksSight", false
                    ),


                    animation: (
                        tileMetadata?.animation ?? []
                    ).map(frame => ({
                        gid: firstgid + frame.tileid,
                        duration: frame.duration
                    })),

                    properties: properties.toObject()
                })
            );
        }
    }

    private processLayers(
        sourceLayers: TiledLayer[],
        registry: TileRegistry,
        layers: TileLayer[],
        objects: MapObject[],
        tileWidth: number,
        tileHeight: number,
        parent: LayerContext
    ): void {

        for (const layer of sourceLayers) {

            const context: LayerContext = {

                visible:
                    parent.visible && layer.visible,

                opacity:
                    parent.opacity * layer.opacity,

                offsetX:
                    parent.offsetX
                    + (layer.offsetx ?? 0)
                    + (layer.x ?? 0) * tileWidth,

                offsetY:
                    parent.offsetY
                    + (layer.offsety ?? 0)
                    + (layer.y ?? 0) * tileHeight
            };

            switch (layer.type) {

                case "tilelayer":
                    layers.push(
                        this.createTileLayer(
                            layer,
                            registry,
                            context,
                            tileWidth,
                            tileHeight
                        )
                    );
                    break;

                case "objectgroup":
                    objects.push(
                        ...this.createObjects(
                            layer,
                            context
                        )
                    );
                    break;

                case "group":
                    this.processLayers(
                        layer.layers,
                        registry,
                        layers,
                        objects,
                        tileWidth,
                        tileHeight,
                        context
                    );
                    break;

                case "imagelayer":
                    throw new Error(
                        `Image layer not supported: ${layer.name}`
                    );
            }
        }
    }

    private createTileLayer(
        layer: TiledTileLayer,
        registry: TileRegistry,
        context: LayerContext,
        tileWidth: number,
        tileHeight: number
    ): TileLayer {

        if (!Array.isArray(layer.data)) {
            throw new Error(
                `Layer ${layer.name} must use JSON tile arrays.`
            );
        }

        if (
            context.offsetX % tileWidth !== 0 ||
            context.offsetY % tileHeight !== 0
        ) {
            throw new Error(
                `Layer ${layer.name} must be grid-aligned.`
            );
        }

        const properties = new TiledProperties(
            layer.properties
        );

        const collision = properties.getBoolean(
            "collision",
            layer.name.toLowerCase() === "collision"
        );

        const foreground = properties.getBoolean(
            "foreground",
            layer.name.toLowerCase() === "foreground"
        );

        const cells = layer.data.map((rawGid, index) => {

            const decoded = TiledGid.decode(rawGid);

            if (decoded.gid === 0) {
                return null;
            }

            if (!registry.has(decoded.gid)) {

                const x = index % layer.width;

                const y = Math.floor(
                    index / layer.width
                );

                throw new Error(
                    `Unknown tile GID: ${decoded.gid}. ` +
                    `Layer: "${layer.name}". ` +
                    `Position: (${x}, ${y}). ` +
                    `Raw GID: ${rawGid}. ` +
                    `Registered tiles: ${registry.size}.`
                );
            }

            const tile = registry.get(decoded.gid);

            return new TileCell(
                tile,
                decoded.flipHorizontal,
                decoded.flipVertical,
                decoded.flipDiagonal
            );
        });

        return new TileLayer(
            {
                name: layer.name,
                width: layer.width,
                height: layer.height,

                visible: context.visible && !collision,
                opacity: context.opacity,

                offsetX: context.offsetX,
                offsetY: context.offsetY,

                collision,
                foreground
            },
            cells
        );
    }

    private createObjects(
        layer: TiledObjectLayer,
        context: LayerContext
    ): MapObject[] {

        return layer.objects.map(object => ({
            id: object.id,
            name: object.name,

            type:
                object.class ||
                object.type ||
                "",

            layer: layer.name,

            x: object.x + context.offsetX,
            y: object.y + context.offsetY,

            width: object.width,
            height: object.height,
            rotation: object.rotation,

            properties: new TiledProperties(
                object.properties
            ).toObject()
        }));
    }

    private debugTileGids(
        layers: readonly TiledLayer[],
        registry: TileRegistry
    ): void {

        for (const layer of layers) {

            if (layer.type === "group") {

                this.debugTileGids(
                    layer.layers,
                    registry
                );

                continue;
            }

            if (layer.type !== "tilelayer") {
                continue;
            }

            if (!Array.isArray(layer.data)) {
                continue;
            }

            const usedGids = new Set<number>();
            const unknownGids = new Set<number>();

            for (const rawGid of layer.data) {

                // Remove Tiled's four high-bit flags.
                const gid = rawGid & 0x0fffffff;

                if (gid === 0) {
                    continue;
                }

                usedGids.add(gid);

                if (!registry.has(gid)) {
                    unknownGids.add(gid);
                }
            }

            const sortedGids = [...usedGids].sort(
                (a, b) => a - b
            );

            console.log(`Layer: ${layer.name}`, {

                uniqueTileCount: usedGids.size,

                minGid: sortedGids[0] ?? 0,

                maxGid:
                    sortedGids[sortedGids.length - 1] ?? 0,

                usedGids: sortedGids,

                unknownGids: [...unknownGids].sort(
                    (a, b) => a - b
                )
            });
        }
    }
}