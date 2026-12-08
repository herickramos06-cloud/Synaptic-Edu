"use client";

import { formatExpression } from "@repo/engine";
import { useEffect, useRef, useState } from "react";
import { BRAND } from "../lib/brand";

export interface ShareCardData {
  title: string;
  situation: string;
  variable: string;
  meaning: string;
  expression: string;
  values: { input: number; output: number }[];
  footer: string;
}

const W = 1080;
const H = 1350;

function fontFamily(name: "--font-display" | "--font-body", fallback: string): string {
  if (typeof window === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}

function draw(canvas: HTMLCanvasElement, d: ShareCardData) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const display = fontFamily("--font-display", "system-ui");
  const body = fontFamily("--font-body", "system-ui");

  // Fondo
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#0d0d1a");
  bg.addColorStop(1, "#15123a");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W * 0.8, H * 0.15, 0, W * 0.8, H * 0.15, 600);
  glow.addColorStop(0, "rgba(108,99,255,0.45)");
  glow.addColorStop(1, "rgba(108,99,255,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#857dff";
  ctx.font = `600 34px ${display}`;
  ctx.fillText("MI PROPIA FÓRMULA", 90, 150);

  ctx.fillStyle = "#a3a3bd";
  ctx.font = `400 40px ${body}`;
  ctx.fillText(d.situation, 90, 215);

  // Fórmula
  const formula = formatExpression(d.expression);
  let size = 150;
  ctx.font = `700 ${size}px ${display}`;
  while (ctx.measureText(formula).width > W - 180 && size > 60) {
    size -= 8;
    ctx.font = `700 ${size}px ${display}`;
  }
  ctx.fillStyle = "#eeeef5";
  ctx.fillText(formula, 90, 470);

  // Significado
  ctx.font = `600 44px ${display}`;
  ctx.fillStyle = "#b4adff";
  ctx.fillText(`${d.variable} =`, 90, 580);
  ctx.font = `400 44px ${body}`;
  ctx.fillStyle = "#eeeef5";
  const meaningX = 90 + ctx.measureText(`${d.variable} = `).width + 24;
  wrap(ctx, d.meaning, meaningX, 580, W - meaningX - 90, 56);

  // Tabla de valores
  let y = 760;
  ctx.strokeStyle = "rgba(255,255,255,0.12)";
  ctx.lineWidth = 2;
  for (const v of d.values) {
    ctx.beginPath();
    ctx.moveTo(90, y - 70);
    ctx.lineTo(W - 90, y - 70);
    ctx.stroke();
    ctx.font = `500 52px ${display}`;
    ctx.fillStyle = "#b4adff";
    ctx.fillText(`${d.variable} = ${fmt(v.input)}`, 90, y);
    ctx.fillStyle = "#00d4a1";
    const out = `→  ${fmt(v.output)}`;
    ctx.fillText(out, W - 90 - ctx.measureText(out).width, y);
    y += 120;
  }

  // Pie
  ctx.font = `600 36px ${display}`;
  ctx.fillStyle = "#eeeef5";
  ctx.fillText(BRAND.name, 90, H - 120);
  ctx.font = `400 30px ${body}`;
  ctx.fillStyle = "#6b6b85";
  ctx.fillText(d.footer, 90, H - 70);
}

function fmt(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toLocaleString("es", { maximumFractionDigits: 2 });
}

function wrap(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxW: number, lh: number) {
  const words = text.split(" ");
  let line = "";
  let yy = y;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, yy);
      line = w;
      yy += lh;
    } else line = test;
  }
  if (line) ctx.fillText(line, x, yy);
}

export function ShareCard({ data, onShared }: { data: ShareCardData; onShared?: (how: string) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const render = () => {
      draw(canvas, data);
      setUrl(canvas.toDataURL("image/png"));
    };
    if (document.fonts?.ready) void document.fonts.ready.then(render);
    else render();
  }, [data]);

  const share = async () => {
    const canvas = ref.current;
    if (!canvas) return;
    const blob: Blob | null = await new Promise((res) => canvas.toBlob(res, "image/png"));
    if (!blob) return;
    const file = new File([blob], "mi-formula.png", { type: "image/png" });
    if (typeof navigator !== "undefined" && navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: "Mi propia fórmula" });
        onShared?.("share");
      } catch {
        // cancelado
      }
    }
  };

  const canShareFiles = typeof navigator !== "undefined" && typeof navigator.canShare === "function";

  return (
    <div className="stack">
      <canvas
        ref={ref}
        width={W}
        height={H}
        style={{ width: "100%", height: "auto", borderRadius: 16, border: "1px solid var(--border)" }}
        aria-label={`Tarjeta: ${data.expression}, ${data.variable} = ${data.meaning}`}
      />
      <div className="row">
        {url ? (
          <a className="btn btn-ghost" style={{ flex: 1 }} href={url} download="mi-formula.png" onClick={() => onShared?.("download")}>
            Descargar imagen
          </a>
        ) : null}
        {canShareFiles ? (
          <button className="btn btn-ghost" style={{ flex: 1 }} type="button" onClick={share}>
            Compartir
          </button>
        ) : null}
      </div>
      <p className="tiny muted">La tarjeta no incluye tu nombre ni ningún dato personal.</p>
    </div>
  );
}
