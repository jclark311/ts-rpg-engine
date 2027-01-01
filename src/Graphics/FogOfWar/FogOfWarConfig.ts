export type FogOfWarMode =
    | "radial"
    | "vignette";

export interface FogOfWarConfig {
    enabled: boolean;
    mode: FogOfWarMode;
    radius: number;
    innerRadius: number;
    opacity: number;
    color: string;
}

export const DefaultFogOfWarConfig: Readonly<FogOfWarConfig> = {
    enabled: false,
    mode: "radial",
    radius: 6,
    innerRadius: 3,
    opacity: 1,
    color: "#000000"
};