import type { GameUI } from "../Data/GameDependencies";

export interface UIComponent {
    readonly id: string;

    visible: boolean;

    update(deltaTime: number): void;

    render(
        context: CanvasRenderingContext2D
    ): void;
}

export abstract class BaseUIComponent
    implements UIComponent {

    public visible = true;

    constructor(
        public readonly id: string
    ) {}

    public update(_deltaTime: number): void {}

    public abstract render(
        context: CanvasRenderingContext2D
    ): void;

    public show(): void {
        this.visible = true;
    }

    public hide(): void {
        this.visible = false;
    }
}

export class UIManager implements GameUI {
    private readonly components = new Map<string, UIComponent>();

    public add(component: UIComponent): void {
        if (this.components.has(component.id)) {
            throw new Error(
                `Duplicate UI component: ${component.id}`
            );
        }

        this.components.set(
            component.id,
            component
        );
    }

    public get(
        id: string
    ): UIComponent | undefined {
        return this.components.get(id);
    }

    public remove(id: string): void {
        this.components.delete(id);
    }

    public show(id: string): void {
        const component = this.get(id);

        if (component) {
            component.visible = true;
        }
    }

    public hide(id: string): void {
        const component = this.get(id);

        if (component) {
            component.visible = false;
        }
    }

    public update(deltaTime: number): void {
        for (
            const component
            of [...this.components.values()]
        ) {
            if (component.visible) {
                component.update(deltaTime);
            }
        }
    }

    public render(
        context: CanvasRenderingContext2D
    ): void {
        for (
            const component
            of [...this.components.values()]
        ) {

            if (!component.visible) {
                continue;
            }

            context.save();

            try {
                component.render(context);
            } finally {
                context.restore();
            }
        }
    }

    public clear(): void {
        this.components.clear();
    }
}