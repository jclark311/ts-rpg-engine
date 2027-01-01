import type {
    Vector2
} from "../SpriteTypes";

import type {
    GameCamera
} from "../../Data/GameDependencies";

import {
    DefaultFogOfWarConfig,
    type FogOfWarConfig
} from "./FogOfWarConfig";


export class FogOfWarRenderer {
    private config: FogOfWarConfig;

    constructor(
        config: Partial<FogOfWarConfig> = {}
    ) {
        this.config = {
            ...DefaultFogOfWarConfig,
            ...config
        };
    }


    // ==================================================
    // Configuration
    // ==================================================
    public configure(
        config: Partial<FogOfWarConfig>
    ): void {
        this.config = {
            ...DefaultFogOfWarConfig,
            ...config
        };
    }

    public get enabled(): boolean {
        return this.config.enabled;
    }

    public set enabled(value: boolean) {
        this.config.enabled = value;
    }


    // ==================================================
    // Rendering
    // ==================================================

    public render(
        context: CanvasRenderingContext2D,
        camera: GameCamera,
        playerWorldPosition: Vector2,
        tileSize: number
    ): void {

        if (!this.enabled) {
            return;
        }

        const width = camera.screenWidth;
        const height = camera.screenHeight;

        const center = this.config.mode === "vignette"
            ? {
                x: width / 2,
                y: height / 2
            }
            : camera.worldToScreen(
                playerWorldPosition
            );

        const outerRadius = Math.max(
            1,
            this.config.radius *
                tileSize *
                camera.zoom
        );

        const innerRadius = Math.max(
            0,
            Math.min(
                outerRadius - 0.01,
                this.config.innerRadius *
                    tileSize *
                    camera.zoom
            )
        );

        const opacity = Math.max(
            0,
            Math.min(1, this.config.opacity)
        );

        context.save();

        // Render fog in screen coordinates.
        context.setTransform(
            1, 0, 0, 1, 0, 0
        );

        context.globalCompositeOperation = "source-over";
        context.globalAlpha = opacity;

        const gradient =
            context.createRadialGradient(
                center.x,
                center.y,
                innerRadius,
                center.x,
                center.y,
                outerRadius
            );

        gradient.addColorStop(
            0,
            "transparent"
        );

        gradient.addColorStop(
            1,
            this.config.color
        );

        context.fillStyle = gradient;

        context.fillRect(
            0,
            0,
            width,
            height
        );

        context.restore();
    }
}