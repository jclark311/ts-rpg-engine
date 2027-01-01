import { Condition } from "../Combinators/Predicates/Condition";
import { And } from "../Combinators/Predicates/And";
import { Or } from "../Combinators/Predicates/Or";
import { Not } from "../Combinators/Predicates/Not";

export interface PlayerContext {
    level: number;
    mana: number;
    characterClass: string;
    statusEffects: string[];
    completedQuests: string[];
}

const minimumLevel = new Condition<PlayerContext>(
    player => player.level >= 10
);

const hasMana = new Condition<PlayerContext>(
    player => player.mana >= 25
);

const isMage = new Condition<PlayerContext>(
    player => player.characterClass === "Mage"
);

const isSorcerer = new Condition<PlayerContext>(
    player => player.characterClass === "Sorcerer"
);

const isSilenced = new Condition<PlayerContext>(
    player => player.statusEffects.includes("Silence")
);

const canCastFireball = new And<PlayerContext>([
    minimumLevel,
    hasMana,
    new Or([isMage, isSorcerer]),
    new Not(isSilenced)
]);

// The resulting predicate can be evaluated just like any individual predicate.
// const canCast = canCastFireball.test(player);