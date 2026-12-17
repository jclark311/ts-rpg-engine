export function withGrid(n: number) {
  return n * 16;
}

export function asGridCoord(x: number, y: number) {
  return `${x * 16},${y * 16}`;
}

export function nextPosition(
  initialX: number,
  initialY: number,
  direction: string,
) {
  let x = initialX;
  let y = initialY;
  const size = 16;
  if (direction === "left") {
    x -= size;
  } else if (direction === "right") {
    x += size;
  } else if (direction === "up") {
    y -= size;
  } else if (direction === "down") {
    y += size;
  }
  return { x, y };
}

export function emitEvent(name: string, detail: any) {
  const event = new CustomEvent(name, {
    detail,
  });
  document.dispatchEvent(event);
}

export function nextLevel(level: number): number {
  const exponent = 1.5;
  const baseXP = 1000;
  return Math.floor(baseXP * Math.pow(level, exponent));
}
