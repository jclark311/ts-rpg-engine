import type { DialogueView } from "./DialogueTypes";

/** Wraps words and also safely breaks exceptionally long words. */
export function wrapDialogueText(text: string, maxWidth: number, measure: (s: string) => number): string[] {
    const lines: string[] = [];
    for (const paragraph of text.split("\n")) {
        let line = "";
        for (const word of paragraph.trim().split(/\s+/)) {
            if (!word) continue;
            const candidate = line ? `${line} ${word}` : word;
            if (measure(candidate) <= maxWidth) { line = candidate; continue; }
            if (line) { lines.push(line); line = ""; }
            if (measure(word) <= maxWidth) { line = word; continue; }
            for (const glyph of Array.from(word)) {
                const next = line + glyph;
                if (line && measure(next) > maxWidth) { lines.push(line); line = glyph; }
                else line = next;
            }
        }
        lines.push(line);
    }
    return lines;
}

interface Layout {
    x: number; y: number; width: number; height: number;
    padding: number; font: number; lineHeight: number;
    bodyY: number; bodyLines: number; choiceY: number;
    choiceHeight: number; visibleChoices: number; footerY: number;
}

export class DialogueRenderer {
    private readonly context: CanvasRenderingContext2D;

    constructor(context: CanvasRenderingContext2D) {
        this.context = context;
    }

    /**
     * Paginate using the actual canvas font and width.
     * Call at node entry (the game's internal canvas resolution is normally fixed).
     */
    public paginate(text: string): string[] {
        const c = this.context;
        const l = this.layout();
        c.save();
        try {
            c.font = `${l.font}px sans-serif`;
            const lines = wrapDialogueText(text, Math.max(1, l.width - l.padding * 2), t => c.measureText(t).width);
            const pages: string[] = [];
            for (let i = 0; i < lines.length; i += l.bodyLines) {
                pages.push(lines.slice(i, i + l.bodyLines).join("\n"));
            }
            return pages;
        } finally { c.restore(); }
    }

    public render(view: DialogueView | undefined): void {
        if (!view) return;
        const c = this.context;
        const l = this.layout();
        c.save();
        try {
            // Always screen space: no camera translation or zoom.
            c.setTransform(1, 0, 0, 1, 0, 0);
            c.globalAlpha = 1;
            c.globalCompositeOperation = "source-over";
            c.fillStyle = "rgba(0, 0, 0, 0.30)";
            c.fillRect(0, 0, c.canvas.width, c.canvas.height);
            c.fillStyle = "#101827";
            c.fillRect(l.x, l.y, l.width, l.height);
            c.strokeStyle = "#d4b477";
            c.lineWidth = 2;
            c.strokeRect(l.x + 1, l.y + 1, l.width - 2, l.height - 2);

            const left = l.x + l.padding;
            const innerWidth = Math.max(1, l.width - l.padding * 2);
            c.textBaseline = "top";
            c.font = `bold ${l.font + 2}px sans-serif`;
            c.fillStyle = "#f4ce8b";
            const pageLabel = view.pageCount > 1 ? `${view.page}/${view.pageCount}` : "";
            const pageWidth = pageLabel ? c.measureText(pageLabel).width + 12 : 0;
            c.fillText(this.fit(view.speaker, Math.max(1, innerWidth - pageWidth)), left, l.y + l.padding);
            if (pageLabel) {
                c.fillStyle = "#aeb9cd";
                c.fillText(pageLabel, left + innerWidth - pageWidth + 12, l.y + l.padding);
            }

            c.strokeStyle = "#48546a";
            c.lineWidth = 1;
            c.beginPath();
            c.moveTo(left, l.bodyY - 5);
            c.lineTo(left + innerWidth, l.bodyY - 5);
            c.stroke();

            c.font = `${l.font}px sans-serif`;
            c.fillStyle = "#f0f2f5";
            view.text.split("\n").slice(0, l.bodyLines).forEach((line, i) => {
                c.fillText(line, left, l.bodyY + i * l.lineHeight, innerWidth);
            });

            if (view.canChoose) {
                const start = Math.max(0, Math.min(view.selectedIndex - l.visibleChoices + 1, view.choices.length - l.visibleChoices));
                view.choices.slice(start, start + l.visibleChoices).forEach((choice, i) => {
                    const selected = i + start === view.selectedIndex;
                    const y = l.choiceY + i * l.choiceHeight;
                    if (selected) {
                        c.fillStyle = "#344967";
                        c.fillRect(left, y, innerWidth, l.choiceHeight - 3);
                    }
                    c.fillStyle = selected ? "#ffe0a4" : "#d4deec";
                    const inset = Math.min(9, l.padding);
                    const label = (selected ? "› " : "  ") + choice.text;
                    c.fillText(this.fit(label, Math.max(1, innerWidth - inset * 2)), left + inset, y + 4);
                });
            }

            c.font = `${Math.max(9, l.font - 3)}px sans-serif`;
            c.fillStyle = "#aeb9cd";
            const hint = view.revealing ? "Confirm: reveal"
                : view.canChoose ? "↑/↓: select   Confirm: choose"
                : view.hasNext ? "Confirm: continue" : "Confirm: close";
            const choiceCount = view.canChoose && view.choices.length > l.visibleChoices
                ? `  (${view.selectedIndex + 1}/${view.choices.length})` : "";
            c.fillText(this.fit(hint + choiceCount + "  •  Cancel: exit", innerWidth), left, l.footerY);

        } finally { c.restore(); }
    }

    private fit(text: string, width: number): string {
        const c = this.context;
        if (c.measureText(text).width <= width) return text;
        const glyphs = Array.from(text);
        while (glyphs.length && c.measureText(glyphs.join("") + "…").width > width) glyphs.pop();
        return glyphs.join("") + "…";
    }

    private layout(): Layout {
        const { width: cw, height: ch } = this.context.canvas;
        const margin = Math.max(4, Math.min(18, Math.floor(Math.min(cw, ch) * .04)));
        const width = Math.max(1, Math.min(760, cw - margin * 2));
        const height = Math.max(1, Math.min(290, ch - margin * 2));
        const font = Math.max(9, Math.min(18, Math.floor(width / 28), Math.floor(height / 14)));
        const padding = Math.max(5, Math.min(16, Math.floor(height * .05)));
        const lineHeight = font + 5;
        const choiceHeight = font + 11;
        const x = Math.floor((cw - width) / 2);
        const y = ch - margin - height;
        const bodyY = y + padding + font + 13;
        const footerY = y + height - padding - Math.max(9, font - 3);
        const space = Math.max(lineHeight + choiceHeight, footerY - bodyY - 10);
        const visibleChoices = Math.max(1, Math.min(3, Math.floor(space / (choiceHeight * 2))));
        const bodyLines = Math.max(1, Math.floor((space - visibleChoices * choiceHeight) / lineHeight));
        const choiceY = bodyY + bodyLines * lineHeight + 5;
        return { x, y, width, height, padding, font, lineHeight, bodyY, bodyLines, choiceY, choiceHeight, visibleChoices, footerY };
    }
}
