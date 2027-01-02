import type { MerchantView } from "./MerchantTypes";
import { wrapDialogueText } from "../Dialogue/DialogueRenderer";

const coin = (gold: number) => `${gold.toLocaleString("en-US")} G`;

/** Screen-space Canvas overlay; no new DOM, animation loop, or keyboard listeners. */
export class MerchantRenderer {
    private readonly c: CanvasRenderingContext2D;
    constructor(context: CanvasRenderingContext2D) { this.c = context; }

    public render(view: MerchantView | undefined): void {
        if (!view) return;
        const c = this.c;
        const cw = c.canvas.width, ch = c.canvas.height;
        // Fixed game canvas (640x480 recommended); adapt down to smaller sizes.
        const margin = Math.max(5, Math.min(20, Math.floor(Math.min(cw, ch) * .04)));
        const width = Math.max(1, Math.min(800, cw - margin * 2));
        const height = Math.max(1, Math.min(540, ch - margin * 2));
        const x = Math.floor((cw - width) / 2), y = Math.floor((ch - height) / 2);
        const font = Math.max(9, Math.min(17, Math.floor(width / 36), Math.floor(height / 19)));
        const pad = Math.max(7, Math.min(18, font));
        const left = x + pad, right = x + width - pad, inner = right - left;
        const rowHeight = font + 13;
        const listTop = y + pad + font * 3 + 13;
        const detailHeight = Math.max(font * 5 + 35, Math.floor(height * .29));
        const detailTop = Math.max(listTop + rowHeight, y + height - detailHeight - pad);
        const count = Math.max(1, Math.floor((detailTop - listTop - 12) / rowHeight));
        const start = Math.max(0, Math.min(view.selectedIndex - count + 1, view.rows.length - count));

        c.save();
        try {
            c.setTransform(1, 0, 0, 1, 0, 0);
            c.globalAlpha = 1;
            c.globalCompositeOperation = "source-over";
            c.fillStyle = "rgba(0,0,0,.52)";
            c.fillRect(0, 0, cw, ch);
            c.fillStyle = "#101827";
            c.fillRect(x, y, width, height);
            c.strokeStyle = "#d4b477";
            c.lineWidth = 2;
            c.strokeRect(x + 1, y + 1, width - 2, height - 2);
            c.textBaseline = "top";
            c.font = `bold ${font + 3}px sans-serif`;
            c.fillStyle = "#f4ce8b";
            const gold = coin(view.gold);
            const goldWidth = c.measureText(gold).width;
            c.fillText(this.fit(view.name, Math.max(1, inner - goldWidth - 12)), left, y + pad);
            c.fillText(gold, right - goldWidth, y + pad);

            c.font = `bold ${font}px sans-serif`;
            const title = view.mode === "buy" ? "Buy items" : view.mode === "sell" ? "Sell items" : "Inn services";
            c.fillStyle = "#aab8ce";
            c.fillText(title, left, y + pad + font + 10);
            c.fillStyle = "#48546a";
            c.fillRect(left, listTop - 7, inner, 1);

            c.font = `${font}px sans-serif`;
            for (const [index, row] of view.rows.slice(start, start + count).entries()) {
                const selected = index + start === view.selectedIndex;
                const rowY = listTop + index * rowHeight;
                if (selected) {
                    c.fillStyle = "#344967";
                    c.fillRect(left, rowY, inner, rowHeight - 3);
                }
                const meta = (row.available === null ? "∞" : String(row.available)) + "   " + coin(row.unitPrice);
                const metaWidth = c.measureText(meta).width;
                c.fillStyle = row.available === 0 ? "#8391a4" : selected ? "#ffe0a4" : "#f0f2f5";
                c.fillText(this.fit((selected ? "› " : "  ") + row.name, Math.max(1, inner - metaWidth - 24)), left + 7, rowY + 5);
                c.fillText(meta, right - metaWidth - 7, rowY + 5);
            }
            if (view.rows.length === 0) {
                c.fillStyle = "#aab8ce";
                c.fillText("Nothing available.", left, listTop);
            }
            c.fillStyle = "#48546a";
            c.fillRect(left, detailTop - 5, inner, 1);

            const row = view.rows[view.selectedIndex];
            if (row) {
                c.font = `bold ${font}px sans-serif`;
                c.fillStyle = "#f4ce8b";
                const total = Number.isSafeInteger(view.total) ? coin(view.total) : "Amount too large";
                const amount = view.mode === "sell" ? "Receive" : "Cost";
                c.fillText(this.fit(`${row.name}   ×${view.quantity}   ${amount}: ${total}`, inner), left, detailTop);
                c.font = `${font}px sans-serif`;
                c.fillStyle = "#d4deec";
                const description = row.category === "service" ? row.description : `${row.category.toUpperCase()} · ${row.description} · Sellable owned: ${row.owned}`;
                const lines = wrapDialogueText(description, inner, t => c.measureText(t).width);
                lines.slice(0, 2).forEach((line, i) => c.fillText(line, left, detailTop + font + 9 + i * (font + 3), inner));
            }

            c.font = `bold ${font}px sans-serif`;
            c.fillStyle = view.confirming ? "#f4ce8b" : "#d4deec";
            const message = view.confirming ? `Confirm ${view.mode === "rest" ? "stay" : view.mode === "buy" ? "purchase" : "sale"}? Confirm again to commit.` : view.message;
            if (message) c.fillText(this.fit(message, inner), left, y + height - pad - font * 2 - 10);
            c.font = `${Math.max(9, font - 2)}px sans-serif`;
            c.fillStyle = "#aab8ce";
            const controls = view.confirming ? "Confirm: proceed   Cancel: go back"
                : view.mode === "rest" ? "↑/↓ Select   Confirm: preview   Cancel: dialogue"
                : "↑/↓ Select · ←/→ Quantity · Confirm · Cancel: dialogue";
            c.fillText(this.fit(controls, inner), left, y + height - pad - font);
        } finally { c.restore(); }
    }

    private fit(text: string, width: number): string {
        if (this.c.measureText(text).width <= width) return text;
        const chars = Array.from(text);
        while (chars.length && this.c.measureText(chars.join("") + "…").width > width) chars.pop();
        return chars.join("") + "…";
    }
}
