import { SpellFactory } from "../Magic/Factories/SpellFactory";

import {
    SpellEffectFactory
} from "../Magic/Factories/SpellEffectFactory";

import {
    DamageSpellCreator
} from "../Magic/Factories/Creators/DamageSpellCreator";

import {
    AoESpellCreator
} from "../Magic/Factories/Creators/AoESpellCreator";

import {
    DoTSpellCreator
} from "../Magic/Factories/Creators/DoTSpellCreator";

import {
    ComboSpellCreator
} from "../Magic/Factories/Creators/ComboSpellCreator";

import {
    CompositeSpellCreator
} from "../Magic/Factories/Creators/CompositeSpellCreator";


export function configureSpells(
    factory: SpellFactory,
    effectFactory: SpellEffectFactory
): void {

    factory

        .register(
            "damage",
            new DamageSpellCreator()
        )

        .register(
            "aoe",
            new AoESpellCreator()
        )

        .register(
            "dot",
            new DoTSpellCreator()
        )

        .register(
            "combo",
            new ComboSpellCreator(effectFactory)
        )

        .register(
            "composite",
            new CompositeSpellCreator(effectFactory)
        );
}
