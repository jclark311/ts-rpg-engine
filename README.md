# ts-rpg-engine

## RPG Engine Written in Typescript

### The new architecture retains the design patterns that provide immediate value:

| Design pattern       | Implementation                    |
| -------------------- | --------------------------------- |
| Composition          | Character contains Sprite         |
| Composite            | Nested spell effects              |
| Strategy             | Interchangeable effect operations |
| Combinator           | Sequence, Parallel, Weighted      |
| Observer / Pub-Sub   | GameEventBus                      |
| Dependency injection | GameContext                       |
| Facade               | CombatSystem                      |


### Spell System Architecture

| Design pattern	    | Application                           |
| --------------------- | ------------------------------------- |
| Facade	            | Character.castSpell()                 |
| Command	            | CastSpellCommand                      |
| Factory	            | SpellFactory                          |
| Flyweight	            | Shared spell instances                |
| Strategy	            | Polymorphic spell effects             |
| Composite	            | Nested spell effect combinators       |
| Observer	            | EventBus and subscribers              |
| State	                | Casting, channeling and recovery      |
| Dependency Injection	| Character receives its casting system |
| Delegation	        | Character delegates casting mechanics |


### Tilemap System Architecture

| Design pattern	    | Implementation                            |
| --------------------- | ----------------------------------------- |
| Facade	            | TilemapSystem                             |
| Flyweight	            | TileRegistry and TileDefinition           |
| Strategy	            | Movement rules and pathfinding            |
| Composite	            | AllMovementRules, AnyMovementRule         |
| Command	            | Tile interaction actions                  |
| Adapter	            | Spell and combat action integration       |
| Observer / PubSub     | Shared GameEventBus                       |
| Dependency Injection  | Subsystem constructors                    |
| Combinator            | Sequence, Parallel, Conditional, Weighted |
| Factory               | Existing combat and spell factories       |