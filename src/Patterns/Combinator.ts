export interface Operation<T> {
  run(context: T): Promise<void>;
}

export class Sequence<T> implements Operation<T> {
  constructor(private children: Operation<T>[]) {}
  async run(c: T) {
    for (const child of this.children) await child.run(c);
  }
}

export class Parallel<T> implements Operation<T> {
  constructor(private children: Operation<T>[]) {}
  async run(c: T) {
    await Promise.all(this.children.map((child) => child.run(c)));
  }
}

export class Weighted<T> implements Operation<T> {
  constructor(
    private children: { weight: number; operation: Operation<T> }[],
    private random = Math.random,
  ) {
    if (
      !children.length ||
      children.some((x) => !Number.isFinite(x.weight) || x.weight <= 0)
    )
      throw Error("Invalid weights");
  }
  async run(c: T) {
    let n = this.random() * this.children.reduce((s, x) => s + x.weight, 0);
    for (const x of this.children) {
      n -= x.weight;
      if (n < 0) {
        await x.operation.run(c);
        return;
      }
    }
    await this.children[this.children.length - 1].operation.run(c);
  }
}
