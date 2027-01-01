import { CameraZoomMode } from "./CameraZoomMode";

export interface CameraOptions {
    zoom?: number;
    zoomMode?: CameraZoomMode;
    smoothing?: number;
    pixelPerfect?: boolean;
    clampToMap?: boolean;
}

// export interface CameraOptions {
//     zoom?: number;
//     zoomMode?: CameraZoomMode;
//     smoothing?: number;
//     pixelPerfect?: boolean;
// }