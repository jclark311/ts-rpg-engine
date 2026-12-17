# ts-rpg-engine

## RPG Engine Written in Typescript

The new architecture retains the design patterns that provide immediate value:

| Design pattern        | Implementation                    |
| --------------------- | --------------------------------- |
| Composition           | Character contains Sprite         |
| Composite             | Nested spell effects              |
| Strategy              | Interchangeable effect operations |
| Combinator            | Sequence, Parallel, Weighted      |
| Observer / Pub-Sub    | GameEventBus                      |
| Dependency injection  | GameContext                       |
| Facade                | CombatSystem                      |
