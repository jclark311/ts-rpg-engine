import { type Point, loadImage } from "../Core/Types";

interface Layer {
  type: string;
  name: string;
  visible?: boolean;
  data?: number[];
  objects?: {
    name: string;
    x: number;
    y: number;
    properties?: { name: string; value: unknown }[];
  }[];
}
interface Tileset {
  firstgid: number;
  image: string;
  tilewidth: number;
  tileheight: number;
  columns: number;
  tilecount: number;
  margin?: number;
  spacing?: number;
}
interface MapData {
  width: number;
  height: number;
  tilewidth: number;
  tileheight: number;
  orientation: string;
  infinite?: boolean;
  layers: Layer[];
  tilesets: Tileset[];
}
export class Tilemap {
  private constructor(
    readonly data: MapData,
    private images: HTMLImageElement[],
  ) {}
  static async load(url: string) {
    const absolute = new URL(url, document.baseURI);
    const response = await fetch(absolute);
    if (!response.ok) throw Error(`Map load failed: ${response.status}`);
    const data: MapData = await response.json();
    if (
      data.orientation !== "orthogonal" ||
      data.infinite ||
      data.tilesets.some((t) => !t.image || !t.columns) ||
      data.layers.some(
        (l) =>
          l.type === "group" ||
          (l.type === "tilelayer" &&
            (!Array.isArray(l.data) ||
              l.data.length !== data.width * data.height)),
      )
    )
      throw Error("Unsupported Tiled format");
    for (const l of data.layers)
      if (l.data?.some((g) => g > 0x0fffffff))
        throw Error("Flipped tiles not supported");
    return new Tilemap(
      data,
      await Promise.all(
        data.tilesets.map((t) => loadImage(new URL(t.image, absolute).href)),
      ),
    );
  }
  blocked(p: Point) {
    const d = this.data;
    return (
      !Number.isInteger(p.x) ||
      !Number.isInteger(p.y) ||
      p.x < 0 ||
      p.y < 0 ||
      p.x >= d.width ||
      p.y >= d.height ||
      d.layers.some(
        (l) => l.name === "Collision" && !!l.data?.[p.y * d.width + p.x],
      )
    );
  }
  spawns() {
    return this.data.layers
      .filter((l) => l.type === "objectgroup" && l.name === "Characters")
      .flatMap((l) =>
        (l.objects ?? []).map((o) => {
          const id =
            o.properties?.find((p) => p.name === "characterId")?.value ??
            o.name;
          if (typeof id !== "string" || !id) throw Error("Missing characterId");
          return {
            id,
            position: {
              x: Math.floor(o.x / this.data.tilewidth),
              y: Math.floor(o.y / this.data.tileheight),
            },
          };
        }),
      );
  }
  render(ctx: CanvasRenderingContext2D, above = false) {
    const d = this.data;
    for (const l of d.layers) {
      if (
        l.type !== "tilelayer" ||
        l.visible === false ||
        l.name === "Collision" ||
        (l.name === "Above") !== above
      )
        continue;
      l.data!.forEach((gid, i) => {
        if (!gid) return;
        const index = d.tilesets.findLastIndex((t) => t.firstgid <= gid);
        const t = d.tilesets[index];
        if (!t || gid - t.firstgid >= t.tilecount)
          throw Error(`Unknown GID ${gid}`);
        const n = gid - t.firstgid,
          m = t.margin ?? 0,
          s = t.spacing ?? 0;
        ctx.drawImage(
          this.images[index],
          m + (n % t.columns) * (t.tilewidth + s),
          m + Math.floor(n / t.columns) * (t.tileheight + s),
          t.tilewidth,
          t.tileheight,
          (i % d.width) * d.tilewidth,
          Math.floor(i / d.width) * d.tileheight,
          d.tilewidth,
          d.tileheight,
        );
      });
    }
  }
}
