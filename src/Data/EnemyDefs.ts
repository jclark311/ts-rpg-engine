import type { ActorDefinition } from "../utils/Types";

export const enemyDefs: Record<string, ActorDefinition> = {
  goblin: {
    id: "goblin",
    name: "Arena Goblin",
    actions: ["attack"],
    stealItem: 10,
    stats: {
      hp_now: 60,
      hp_max: 60,
      mp_now: 0,
      mp_max: 0,
      strength: 15,
      speed: 6,
      intelligence: 2,
      counter: 0,
    },
    drop: {
      xp: 150,
      gold: [5, 15],
      chance: [
        {
          oddment: 1,
          item: { id: -1 },
        },
        {
          oddment: 3,
          item: { id: 10 },
        },
      ],
    },
  },
  goblin_field: {
    id: "goblin_field",
    name: "Field Goblin",
    actions: ["attack"],
    stealItem: 10,
    stats: {
      hp_now: 40,
      hp_max: 40,
      mp_now: 0,
      mp_max: 0,
      strength: 12,
      speed: 6,
      intelligence: 8,
      counter: 0,
    },
    drop: {
      xp: 50,
      gold: [5, 15],
      chance: [
        {
          oddment: 1,
          item: { id: -1 },
        },
        {
          oddment: 3,
          item: { id: 10 },
        },
      ],
    },
  },
  goblin_forest: {
    id: "goblin_forest",
    name: "Forest Goblin",
    actions: ["attack"],
    stealItem: 10,
    stats: {
      hp_now: 60,
      hp_max: 60,
      mp_now: 0,
      mp_max: 0,
      strength: 20,
      speed: 5,
      intelligence: 9,
      counter: 0,
    },
    drop: {
      xp: 75,
      gold: [15, 20],
      chance: [
        {
          oddment: 1,
          item: { id: -1 },
        },
        {
          oddment: 1,
          item: { id: 10 },
        },
      ],
    },
  },
  cave_drake: {
    id: "cave_drake",
    name: "Cave Drake",
    actions: ["attack"],
    stealItem: 10,
    stats: {
      hp_now: 250,
      hp_max: 250,
      mp_now: 0,
      mp_max: 0,
      strength: 30,
      speed: 13,
      intelligence: 20,
      counter: 0,
    },
    drop: {
      xp: 750,
      gold: [15, 20],
      chance: [
        {
          oddment: 1,
          item: { id: -1 },
        },
        {
          oddment: 1,
          item: { id: 10 },
        },
      ],
    },
  },
};
