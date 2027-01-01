import { Registry } from "../Core/Registry";

import { Race } from "./Race";
import { RaceType } from "./CharacterTypes";

export class RaceRegistry
    extends Registry<RaceType, Race> {}