export const specialDB = {
  slash: {
    name: 'Slash',
    mpCost: 15,
    action: 'slash',
    timePoints: 10,
    target: { selector: 'SideEnemy', switchSides: false, type: 'Side' },
  },
  steal: {
    name: 'Steal',
    mpCost: 0,
    action: 'steal',
    timePoints: 10,
    target: { selector: 'WeakestEnemy', switchSides: false, type: 'One' },
  },
} as const;
