// import type { TileDefinition } from "../World/Tilemap/TileDefinition";
// import { TileId } from "../World/Tilemap/TileId";

// export const TileDefinitions: TileDefinition[] = [

//     // -----------------------------------------
//     // Natural terrain
//     // -----------------------------------------

//     {
//         id: TileId.GRASS,
//         name: "Grass",
//         walkable: true,
//         blocksSight: false,
//         movementCost: 1,
//         color: "#648c48",
//         tags: ["ground", "grass"]
//     },

//     {
//         id: TileId.WALL,
//         name: "Wall",
//         walkable: false,
//         blocksSight: true,
//         movementCost: 1,
//         color: "#666666",
//         tags: ["solid", "wall"]
//     },

//     {
//         id: TileId.WATER,
//         name: "Water",
//         walkable: false,
//         blocksSight: false,
//         movementCost: 1,
//         color: "#357abd",
//         tags: ["water"]
//     },

//     {
//         id: TileId.LAVA,
//         name: "Lava",
//         walkable: true,
//         blocksSight: false,
//         movementCost: 4,
//         color: "#e25822",
//         tags: ["hazard", "lava"]
//     },

//     {
//         id: TileId.FOREST,
//         name: "Forest",
//         walkable: true,
//         blocksSight: true,
//         movementCost: 2,
//         color: "#285c32",
//         tags: ["forest", "ground"]
//     },

//     {
//         id: TileId.SAND,
//         name: "Sand",
//         walkable: true,
//         blocksSight: false,
//         movementCost: 2,
//         color: "#d9c38a",
//         tags: ["ground", "sand"]
//     },

//     {
//         id: TileId.MOUNTAIN,
//         name: "Mountain",
//         walkable: false,
//         blocksSight: true,
//         movementCost: 1,
//         color: "#858585",
//         tags: ["mountain", "solid"]
//     },

//     // -----------------------------------------
//     // Roads and structures
//     // -----------------------------------------

//     {
//         id: TileId.STONE_FLOOR,
//         name: "Stone Floor",
//         walkable: true,
//         blocksSight: false,
//         movementCost: 1,
//         color: "#a09b91",
//         tags: ["ground", "stone"]
//     },

//     {
//         id: TileId.TREE_CANOPY,
//         name: "Tree Canopy",
//         walkable: true,
//         blocksSight: false,
//         movementCost: 1,
//         color: "#244f29",
//         tags: ["overhead", "tree"]
//     },

//     {
//         id: TileId.DIRT_ROAD,
//         name: "Dirt Road",
//         walkable: true,
//         blocksSight: false,
//         movementCost: 1,
//         color: "#b49a72",
//         tags: ["ground", "road"]
//     },

//     {
//         id: TileId.BUILDING_WALL,
//         name: "Building Wall",
//         walkable: false,
//         blocksSight: true,
//         movementCost: 1,
//         color: "#9c8065",
//         tags: ["building", "wall", "solid"]
//     },

//     {
//         id: TileId.ROOF,
//         name: "Roof",
//         walkable: true,
//         blocksSight: false,
//         movementCost: 1,
//         color: "#a05240",
//         tags: ["overhead", "building"]
//     },

//     {
//         id: TileId.DOOR,
//         name: "Door",
//         walkable: true,
//         blocksSight: false,
//         movementCost: 1,
//         color: "#795548",
//         tags: ["door", "transition"]
//     },

//     {
//         id: TileId.BRIDGE,
//         name: "Bridge",
//         walkable: true,
//         blocksSight: false,
//         movementCost: 1,
//         color: "#a98254",
//         tags: ["bridge", "ground"]
//     },

//     // -----------------------------------------
//     // Dungeon tiles
//     // -----------------------------------------

//     {
//         id: TileId.DUNGEON_FLOOR,
//         name: "Dungeon Floor",
//         walkable: true,
//         blocksSight: false,
//         movementCost: 1,
//         color: "#77736d",
//         tags: ["dungeon", "ground"]
//     },

//     {
//         id: TileId.DUNGEON_WALL,
//         name: "Dungeon Wall",
//         walkable: false,
//         blocksSight: true,
//         movementCost: 1,
//         color: "#3e4147",
//         tags: ["dungeon", "wall", "solid"]
//     },

//     {
//         id: TileId.STAIRS_UP,
//         name: "Stairs Up",
//         walkable: true,
//         blocksSight: false,
//         movementCost: 1,
//         color: "#b8b4a9",
//         tags: ["stairs", "transition"]
//     },

//     {
//         id: TileId.STAIRS_DOWN,
//         name: "Stairs Down",
//         walkable: true,
//         blocksSight: false,
//         movementCost: 1,
//         color: "#514b44",
//         tags: ["stairs", "transition"]
//     },

//     // -----------------------------------------
//     // Map transitions
//     // -----------------------------------------

//     {
//         id: TileId.TOWN_ENTRANCE,
//         name: "Town Entrance",
//         walkable: true,
//         blocksSight: false,
//         movementCost: 1,
//         color: "#d1ad77",
//         tags: ["town", "transition"]
//     },

//     {
//         id: TileId.DUNGEON_ENTRANCE,
//         name: "Dungeon Entrance",
//         walkable: true,
//         blocksSight: false,
//         movementCost: 1,
//         color: "#45434a",
//         tags: ["dungeon", "transition"]
//     },

//     // -----------------------------------------
//     // Interactive objects
//     // -----------------------------------------

//     {
//         id: TileId.CHEST,
//         name: "Treasure Chest",
//         walkable: false,
//         blocksSight: false,
//         movementCost: 1,
//         color: "#b58a35",
//         tags: ["treasure", "interactable"]
//     }
// ];

// // export const TileDefinitions: TileDefinition[] = [
// //     {
// //         id: 1,
// //         name: "Grass",
// //         walkable: true,
// //         blocksSight: false,
// //         movementCost: 1,
// //         color: "#648c48",
// //         sprite: { column: 0, row: 0 },
// //         tags: ["ground", "grass"]
// //     },
// //     {
// //         id: 2,
// //         name: "Wall",
// //         walkable: false,
// //         blocksSight: true,
// //         movementCost: 1,
// //         color: "#666666",
// //         sprite: { column: 1, row: 0 },
// //         tags: ["solid", "wall"]
// //     },
// //     {
// //         id: 3,
// //         name: "Water",
// //         walkable: false,
// //         blocksSight: false,
// //         movementCost: 1,
// //         color: "#357abd",
// //         sprite: { column: 2, row: 0 },
// //         tags: ["water"]
// //     },
// //     {
// //         id: 4,
// //         name: "Lava",
// //         walkable: true,
// //         blocksSight: false,
// //         movementCost: 4,
// //         color: "#e25822",
// //         sprite: { column: 3, row: 0 },
// //         tags: ["hazard", "lava"]
// //     },
// //     {
// //         id: 5,
// //         name: "Forest",
// //         walkable: true,
// //         blocksSight: true,
// //         movementCost: 2,
// //         color: "#285c32",
// //         sprite: { column: 4, row: 0 },
// //         tags: ["forest"]
// //     },
// //     {
// //         id: 6,
// //         name: "Stone Floor",
// //         walkable: true,
// //         blocksSight: false,
// //         movementCost: 1,
// //         color: "#a09b91",
// //         sprite: { column: 5, row: 0 },
// //         tags: ["ground", "stone"]
// //     },
// //     {
// //         id: 7,
// //         name: "Tree Canopy",
// //         walkable: true,
// //         blocksSight: false,
// //         movementCost: 1,
// //         color: "#244f29",
// //         sprite: { column: 0, row: 1 },
// //         tags: ["overhead"]
// //     }
// // ];

// // import type { TileDefinition } from "../World/Tilemap/TileDefinition";

// // export const TileDefinitions: TileDefinition[] = [
// //     {
// //         id: 1,
// //         name: "Grass",
// //         walkable: true,
// //         blocksSight: false,
// //         movementCost: 1,
// //         color: "#648c48",
// //         tags: ["ground", "grass"]
// //     },
// //     {
// //         id: 2,
// //         name: "Wall",
// //         walkable: false,
// //         blocksSight: true,
// //         movementCost: 1,
// //         color: "#666666",
// //         tags: ["solid", "wall"]
// //     },
// //     {
// //         id: 3,
// //         name: "Water",
// //         walkable: false,
// //         blocksSight: false,
// //         movementCost: 1,
// //         color: "#357abd",
// //         tags: ["water"]
// //     },
// //     {
// //         id: 4,
// //         name: "Lava",
// //         walkable: true,
// //         blocksSight: false,
// //         movementCost: 4,
// //         color: "#e25822",
// //         tags: ["hazard", "lava"]
// //     },
// //     {
// //         id: 5,
// //         name: "Forest",
// //         walkable: true,
// //         blocksSight: true,
// //         movementCost: 2,
// //         color: "#285c32",
// //         tags: ["forest"]
// //     }
// // ];
