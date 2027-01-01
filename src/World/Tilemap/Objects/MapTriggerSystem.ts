import { Tilemap } from "../Tilemap";


// export class MapTriggerSystem {

//     private readonly handlers =
//         new Map<string, MapTriggerHandler>();

//     private activeTriggers = new Set<number>();

//     private currentMap?: Tilemap;

//     public register(
//         type: string,
//         handler: MapTriggerHandler
//     ): void {

//         this.handlers.set(type, handler);
//     }

//     public reset(): void {
//         this.activeTriggers.clear();
//         this.currentMap = undefined;
//     }

//     public async update(
//         map: Tilemap,
//         position: WorldPosition
//     ): Promise<void> {

//         if (this.currentMap !== map) {
//             this.reset();
//             this.currentMap = map;
//         }

//         const previous = this.activeTriggers;
//         const current = new Set<number>();

//         const entered: MapObject[] = [];

//         for (const object of map.objects) {

//             if (!this.handlers.has(object.type)) {
//                 continue;
//             }

//             if (!this.contains(object, position)) {
//                 continue;
//             }

//             current.add(object.id);

//             if (!previous.has(object.id)) {
//                 entered.push(object);
//             }
//         }

//         this.activeTriggers = current;

//         for (const object of entered) {

//             await this.handlers.get(object.type)
//                 ?.execute(object);

//             if (this.currentMap !== map) {
//                 break;
//             }
//         }
//     }

//     private contains(
//         object: MapObject,
//         position: WorldPosition
//     ): boolean {

//         return position.x >= object.x
//             && position.y >= object.y
//             && position.x < object.x + object.width
//             && position.y < object.y + object.height;
//     }
// }