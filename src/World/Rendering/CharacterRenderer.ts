import { Character } from "../../Character/Character";
import type { EntityRenderer } from "./TilemapRenderer";
import type { GameCharacterRenderer, CharacterWorldAdapter } from "../../Data/GameDependencies";
import type { CameraViewport } from "./TilemapRenderer";
import { Tilemap } from "../Tilemap/Tilemap";

// import { Character } from "../Characters/Character";

// import {
//     GameCharacterRenderer,
//     CharacterWorldAdapter
// } from "../Core/GameDependencies";

// import {
//     CameraViewport
// } from "../World/Tilemap/Rendering/TilemapRenderer";

// import {
//     Tilemap
// } from "../World/Tilemap/Tilemap";

export type CharacterDrawStrategy = (
    context: CanvasRenderingContext2D,
    character: Character,
    x: number,
    y: number,
    interpolation: number
) => void;

export class CharacterRenderer
    implements GameCharacterRenderer {

    constructor(
        private readonly context:
            CanvasRenderingContext2D,

        private readonly characterWorld:
            CharacterWorldAdapter,

        private readonly drawCharacter:
            CharacterDrawStrategy

    ) {}

    public render(
        characters: readonly Character[],
        camera: CameraViewport,
        interpolation: number,
        map: Tilemap
    ): void {

        // Resolve positions once per frame.
        const entries = characters.map(character => ({
            character,
            position:
                this.characterWorld.getWorldPosition(
                    character,
                    map
                )
        }));

        // Draw characters further up the map first.
        // This produces basic Y-axis depth sorting.

        entries.sort(
            (a, b) => a.position.y - b.position.y
        );

        this.context.save();

        try {

            this.context.imageSmoothingEnabled = false;

            for (const entry of entries) {

                const screenX =
                    entry.position.x - camera.x;

                const screenY =
                    entry.position.y - camera.y;

                this.context.save();

                try {

                    this.drawCharacter(

                        this.context,

                        entry.character,

                        screenX,

                        screenY,

                        interpolation
                    );

                } finally {

                    this.context.restore();
                }
            }

        } finally {

            this.context.restore();
        }
    }
}

// export class CharacterRenderer
//     implements EntityRenderer<Character> {

//     render(
//         context: CanvasRenderingContext2D,
//         character: Character,
//         x: number,
//         y: number,
//         tileSize: number
//     ): void {

//         if (!character.isAlive) {
//             return;
//         }

//         context.save();

//         context.fillStyle =
//             character.teamId === "player"
//                 ? "#2563eb"
//                 : "#dc2626";

//         context.beginPath();

//         context.arc(
//             x + tileSize / 2,
//             y + tileSize / 2,
//             tileSize * 0.35,
//             0,
//             Math.PI * 2
//         );

//         context.fill();

//         context.strokeStyle = "#ffffff";
//         context.lineWidth = 2;
//         context.stroke();

//         context.fillStyle = "#ffffff";
//         context.font = "10px sans-serif";
//         context.textAlign = "center";

//         context.fillText(
//             character.id,
//             x + tileSize / 2,
//             y - 4
//         );

//         context.restore();
//     }
// }