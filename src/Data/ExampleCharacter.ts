export const ExampleCharacter = {
  id: "hero",
  name: "Aldric",
  raceId: "human",
  classId: "warrior",
  faction: "player",
  spriteId: "warrior",
};

export const ExamplePlayer = {
  version: 1,
  id: "player",
  name: "Aldric",
  raceId: "human",
  classId: "warrior",
  faction: "player",
  teamId: "player",
  level: 3,
  experience: 75,
  health: 120,
  mana: 40,
  position: {
    x: 160,
    y: 192,
  },
  direction: "down",
  spells: ["fireball", "heal"],
  abilities: ["power-strike"],
  skills: ["swordsmanship"],
  quests: ["find-the-lost-sword"],
};
