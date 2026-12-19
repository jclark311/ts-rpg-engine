import type { ItemDefinition } from '../utils/Types';

export const itemDB: Record<string, ItemDefinition> = {
  empty: { id: 0, name: '', type: '', description: '', stats: {} },
  boneBlade: {
    id: 1,
    name: 'Bone Blade',
    type: 'weapon',
    icon: 'sword',
    restriction: ['hero'],
    description: 'A wicked sword made from bone.',
    stats: {
      add: {
        attack: 5,
      },
    },
    price: 300,
  },
  boneArmor: {
    id: 2,
    name: 'Bone Armor',
    type: 'armor',
    icon: 'plate',
    restriction: ['hero'],
    description: 'Armor made from plates of blackened bone.',
    stats: {
      add: {
        defense: 5,
        resist: 1,
      },
    },
    price: 500,
  },
  ringOfTitan: {
    id: 3,
    name: 'Ring of Titan',
    type: 'accessory',
    description: 'Grants the strength of the Titan.',
    stats: {
      add: {
        strength: 10,
      },
    },
    price: 1000,
  },
  worldTreeBranch: {
    id: 4,
    name: 'World Tree Branch',
    type: 'weapon',
    icon: 'stave',
    restriction: ['mage'],
    description: 'A hard wood branch.',
    stats: {
      add: {
        attack: 2,
        magic: 5,
      },
    },
    price: 300,
  },
  dragonsCloak: {
    id: 5,
    name: "Dragon's Cloak",
    type: 'armor',
    icon: 'robe',
    restriction: ['mage'],
    description: 'A cloak of dragon scales.',
    stats: {
      add: {
        defense: 3,
        resist: 10,
      },
    },
    price: 500,
  },
  singersStone: {
    id: 6,
    name: "Singer's Stone",
    type: 'accessory',
    description: "The stone's song resists magical attacks.",
    stats: {
      add: {
        resist: 10,
      },
    },
    price: 1000,
  },
  blackDagger: {
    id: 7,
    name: 'Black Dagger',
    type: 'weapon',
    icon: 'dagger',
    restriction: ['thief'],
    description: 'A dagger made out of an unknown material.',
    stats: {
      add: {
        attack: 4,
      },
    },
    price: 100,
  },
  footpadLeathers: {
    id: 8,
    name: 'Footpad Leathers',
    type: 'armor',
    icon: 'leather',
    restriction: ['thief'],
    description: 'Light armor for silent movement.',
    stats: {
      add: {
        defense: 3,
      },
    },
    price: 250,
  },
  swiftBoots: {
    id: 9,
    name: 'Swift Boots',
    type: 'accessory',
    description: 'Increases speed by 25%',
    stats: {
      mult: {
        speed: 0.25,
      },
    },
    price: 2000,
  },
  healPotion: {
    id: 10,
    name: 'Heal Potion',
    type: 'useable',
    description: 'Heal a small amount of HP.',
    use: {
      action: 'hp_restore',
      restore: 250,
      target: {
        selector: 'MostHurtParty',
        switchSides: true,
        type: 'One',
      },
      hint: 'Choose target to heal.',
    },
    price: 50,
  },
  phoenixDown: {
    id: 11,
    name: 'Phoenix Down',
    type: 'useable',
    description: 'Revives a fallen party member.',
    use: {
      action: 'revive',
      restore: 0.25,
      target: {
        selector: 'DeadParty',
        switchSides: true,
        type: 'One',
      },
      hint: 'Choose target to revive.',
    },
    price: 100,
  },
  manaPotion: {
    id: 12,
    name: 'Mana Potion',
    type: 'useable',
    description: 'Restores a small amount of MP.',
    use: {
      action: 'mp_restore',
      restore: 50,
      target: {
        selector: 'MostDrainedParty',
        switchSides: true,
        type: 'One',
      },
      hint: 'Choose target to restore mana.',
    },
    price: 100,
  },
  mysteriousTorque: {
    id: 13,
    name: 'Mysterious Torque',
    type: 'accessory',
    description: 'A golden torque that glitters.',
    stats: {
      add: {
        strength: 10,
        speed: 10,
      },
    },
    price: 1000,
  },
  gemstone: {
    id: 14,
    name: 'Gemstone',
    type: 'key',
    description: 'Red gemstone shaped like a small skull.',
  },
  keystone: {
    id: 15,
    name: 'Keystone',
    type: 'key',
    description: 'A heavy stone orb.',
  },
};

export const emptyItem = itemDB[0];
