"use client";

/* More chart forms for the Rebound write-up, each picked for its data's job:
 *   Dumbbell     - two conditions per row (before/after, dead/free): the gap is the message
 *   HeatGrid     - a 2 x 2 factorial design, one small grid per measure
 *   LineBand     - an ordered progression (grip level, dynamic) with an optional min-max band
 *   Columns      - grouped columns, up to 3 categorical series
 *   StackedBars  - distribution of outcomes per category (sequential ramp, ordered)
 *   DotMatrix    - one dot per planned event, filled if it happened
 * Colors: reference data-viz palette (light / dark steps) via Tailwind dark: classes, since the site toggles a .dark class.
 * Every figure has a hover tooltip and a table view. */

import React, { useRef, useState } from "react";

const C = {
    ours: "fill-[#257de0] dark:fill-[#338ced]",
    oursStroke: "stroke-[#257de0] dark:stroke-[#338ced]",
    base: "fill-[#8c8c8c] dark:fill-[#6b6b6b]",
    baseStroke: "stroke-[#8c8c8c] dark:stroke-[#6b6b6b]",
    cat: ["fill-[#257de0] dark:fill-[#338ced]", "fill-[#f47230] dark:fill-[#e76624]", "fill-[#00b894] dark:fill-[#00a888]"],
    catBg: ["bg-[#257de0] dark:bg-[#338ced]", "bg-[#f47230] dark:bg-[#e76624]", "bg-[#00b894] dark:bg-[#00a888]"],
    seq: ["#cce3fd", "#84b9f3", "#338ced", "#1b64be", "#0e3d7e"],
    seqDark: ["#1b3a5e", "#1f5a9c", "#338ced", "#6aabf1", "#b6d5f8"],
};
const txt = "fill-muted-foreground";
const ink = "fill-foreground";
const grid = "stroke-foreground/10";
const fmt = (v: number, d = 2) => (d === 0 ? v.toFixed(0) : v.toFixed(d)).replace("-", "−");

/* ---------- shared figure shell with tooltip + table ---------- */
type Tip = { x: number; y: number; text: React.ReactNode } | null;
function useTip() {
    const box = useRef<HTMLDivElement>(null);
    const [tip, setTip] = useState<Tip>(null);
    const on = (text: React.ReactNode) => ({
        onMouseMove: (e: React.MouseEvent) => {
            const r = box.current?.getBoundingClientRect();
            if (r) setTip({ x: e.clientX - r.left, y: e.clientY - r.top, text });
        },
        onMouseLeave: () => setTip(null),
        style: { cursor: "default" } as React.CSSProperties,
    });
    return { box, tip, on };
}

export function Fig({
    title,
    takeaway,
    caption,
    legend,
    table,
    children,
    tip,
    boxRef,
}: {
    title: string;
    takeaway?: string;
    caption?: string;
    legend?: { label: string; cls: string; shape?: "sq" | "dot" | "ring" | "line" }[];
    table?: { head: string[]; rows: (string | number)[][] };
    children: React.ReactNode;
    tip?: Tip;
    boxRef?: React.RefObject<HTMLDivElement | null>;
}) {
    return (
        <figure className="my-8 rounded-2xl border border-muted bg-muted/5 p-5 sm:p-6">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                    <p className="text-base font-semibold text-foreground">{title}</p>
                    {takeaway && <p className="mt-1 text-sm text-muted-foreground">{takeaway}</p>}
                </div>
                {legend && (
                    <div className="flex shrink-0 flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
                        {legend.map((l) => (
                            <span key={l.label} className="flex items-center gap-1.5">
                                <span
                                    className={
                                        l.shape === "dot"
                                            ? `h-2.5 w-2.5 rounded-full ${l.cls}`
                                            : l.shape === "ring"
                                              ? `h-2.5 w-2.5 rounded-full border-2 ${l.cls}`
                                              : l.shape === "line"
                                                ? `h-0 w-4 border-t-2 border-dashed ${l.cls}`
                                                : `h-2.5 w-2.5 rounded-[2px] ${l.cls}`
                                    }
                                />
                                {l.label}
                            </span>
                        ))}
                    </div>
                )}
            </div>
            <div ref={boxRef} className="relative">
                {children}
                {tip && (
                    <div
                        className="pointer-events-none absolute z-20 w-max max-w-[260px] -translate-x-1/2 -translate-y-full rounded-md border border-muted bg-background px-2.5 py-1.5 text-[11px] leading-snug text-foreground shadow-lg"
                        style={{ left: tip.x, top: tip.y - 10 }}
                    >
                        {tip.text}
                    </div>
                )}
            </div>
            {table && (
                <details className="mt-4 text-xs text-muted-foreground">
                    <summary className="cursor-pointer select-none">Table view</summary>
                    <table className="mt-2 w-full border-collapse text-left tabular-nums">
                        <thead>
                            <tr className="border-b border-muted">
                                {table.head.map((h) => (
                                    <th key={h} className="py-1 pr-3 font-medium">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {table.rows.map((r, i) => (
                                <tr key={i} className="border-b border-muted/40">
                                    {r.map((c, j) => (
                                        <td key={j} className="py-1 pr-3">{c}</td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </details>
            )}
            {caption && <figcaption className="mt-3 text-xs leading-relaxed text-muted-foreground/70">{caption}</figcaption>}
        </figure>
    );
}

/* ---------- Dumbbell ---------- */
export function Dumbbell({
    title, takeaway, caption, rows, min, max, unit = "", digits = 2, aName, bName, refName, showGap = false,
}: {
    title: string; takeaway?: string; caption?: string;
    rows: { label: string; a: number; b: number; ref?: number; note?: string }[];
    min: number; max: number; unit?: string; digits?: number;
    aName: string; bName: string; refName?: string; showGap?: boolean;
}) {
    const t = useTip();
    const W = 720, L = 170, R = 70, rowH = 44, top = 18, H = top + rows.length * rowH + 22;
    const x = (v: number) => L + ((v - min) / (max - min)) * (W - L - R);
    const ticks = Array.from({ length: 5 }, (_, i) => min + ((max - min) * i) / 4);
    const u = unit ? ` ${unit}` : "";
    return (
        <Fig title={title} takeaway={takeaway} caption={caption} tip={t.tip} boxRef={t.box}
            legend={[
                { label: aName, cls: "bg-[#8c8c8c] dark:bg-[#6b6b6b]", shape: "dot" },
                { label: bName, cls: "bg-[#257de0] dark:bg-[#338ced]", shape: "dot" },
                ...(refName ? [{ label: refName, cls: "border-foreground/60", shape: "ring" as const }] : []),
            ]}
            table={{ head: ["", aName, bName, ...(refName ? [refName] : [])], rows: rows.map((r) => [r.label, fmt(r.a, digits) + u, fmt(r.b, digits) + u, ...(refName ? [r.ref !== undefined ? fmt(r.ref, digits) + u : "–"] : [])]) }}>
            <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto w-full max-w-[780px]">
                {ticks.map((v) => (
                    <g key={v}>
                        <line x1={x(v)} x2={x(v)} y1={top - 6} y2={H - 20} className={grid} />
                        <text x={x(v)} y={H - 6} textAnchor="middle" fontSize="11" className={txt}>{fmt(v, digits === 0 ? 0 : 1)}</text>
                    </g>
                ))}
                {rows.map((r, i) => {
                    const y = top + i * rowH + rowH / 2;
                    return (
                        <g key={r.label} {...t.on(<><b>{r.label}</b><br />{aName}: {fmt(r.a, digits)}{u} · {bName}: {fmt(r.b, digits)}{u}{r.ref !== undefined ? <> · {refName}: {fmt(r.ref, digits)}{u}</> : null}{r.note ? <><br />{r.note}</> : null}</>)}>
                            <rect x={0} y={y - rowH / 2} width={W} height={rowH} fill="transparent" />
                            <text x={L - 12} y={y + 4} textAnchor="end" fontSize="12.5" className={txt}>{r.label}</text>
                            <line x1={x(r.a)} x2={x(r.b)} y1={y} y2={y} strokeWidth={3} className="stroke-foreground/20" strokeLinecap="round" />
                            {r.ref !== undefined && <circle cx={x(r.ref)} cy={y} r={8} fill="none" strokeWidth={1.5} className="stroke-foreground/60" />}
                            <circle cx={x(r.a)} cy={y} r={6} className={C.base} strokeWidth={2} style={{ stroke: "var(--color-background, hsl(var(--background)))" }} />
                            <circle cx={x(r.b)} cy={y} r={6} className={C.ours} strokeWidth={2} style={{ stroke: "var(--color-background, hsl(var(--background)))" }} />
                            {showGap ? (
                                <text x={Math.max(x(r.a), x(r.b)) + 14} y={y + 4} fontSize="12" className={ink} fontWeight={600}>
                                    {`range ${fmt(Math.abs(r.b - r.a), digits)}${u}`}
                                </text>
                            ) : (
                                <>
                                    <text x={x(r.b)} y={y - 13} textAnchor="middle" fontSize="12" className={ink} fontWeight={600}>{fmt(r.b, digits) + u}</text>
                                    <text x={x(r.a)} y={y - 13} textAnchor="middle" fontSize="11" className={txt}>{fmt(r.a, digits) + u}</text>
                                </>
                            )}
                        </g>
                    );
                })}
            </svg>
        </Fig>
    );
}

/* ---------- 2 x 2 heat grids ---------- */
export function HeatGrid({
    title, takeaway, caption, rowsName, colsName, rows, cols, measures, digits = 3, highlight,
}: {
    title: string; takeaway?: string; caption?: string; rowsName: string; colsName: string;
    rows: string[]; cols: string[]; measures: { name: string; values: number[][] }[]; digits?: number; highlight?: [number, number];
}) {
    const t = useTip();
    const cell = 74;
    return (
        <Fig title={title} takeaway={takeaway} caption={caption} tip={t.tip} boxRef={t.box}
            table={{ head: [rowsName, colsName, ...measures.map((m) => m.name)], rows: rows.flatMap((r, i) => cols.map((c, j) => [r, c, ...measures.map((m) => fmt(m.values[i][j], digits))])) }}>
            <div className="grid grid-cols-2 gap-x-6 gap-y-6 lg:grid-cols-4">
                {measures.map((m) => {
                    const flat = m.values.flat(); const lo = Math.min(...flat), hi = Math.max(...flat);
                    const step = (v: number) => (hi === lo ? 2 : Math.round(((v - lo) / (hi - lo)) * 4));
                    return (
                        <div key={m.name}>
                            <p className="mb-2 text-sm font-semibold text-foreground">{m.name}</p>
                            <svg viewBox={`0 0 ${70 + 2 * cell} ${26 + 2 * cell}`} className="w-full max-w-[240px]">
                                {cols.map((c, j) => (
                                    <text key={c} x={70 + j * cell + cell / 2} y={14} textAnchor="middle" fontSize="10.5" className={txt}>{c}</text>
                                ))}
                                {rows.map((r, i) => (
                                    <g key={r}>
                                        <text x={64} y={26 + i * cell + cell / 2 + 4} textAnchor="end" fontSize="10.5" className={txt}>{r}</text>
                                        {cols.map((c, j) => {
                                            const v = m.values[i][j]; const s = step(v);
                                            const hl = highlight && highlight[0] === i && highlight[1] === j;
                                            return (
                                                <g key={c} {...t.on(<><b>{m.name}</b><br />{r} · {c}: {fmt(v, digits)}</>)}>
                                                    <rect x={70 + j * cell + 2} y={26 + i * cell + 2} width={cell - 4} height={cell - 4} rx={6}
                                                        className="dark:hidden" fill={C.seq[s]} />
                                                    <rect x={70 + j * cell + 2} y={26 + i * cell + 2} width={cell - 4} height={cell - 4} rx={6}
                                                        className="hidden dark:block" fill={C.seqDark[s]} />
                                                    {hl && <rect x={70 + j * cell + 2} y={26 + i * cell + 2} width={cell - 4} height={cell - 4} rx={6} fill="none" strokeWidth={2.5} className="stroke-foreground" />}
                                                    <text x={70 + j * cell + cell / 2} y={26 + i * cell + cell / 2 + 5} textAnchor="middle" fontSize="14" fontWeight={hl ? 700 : 500}
                                                        className={s >= 3 ? "fill-white dark:fill-[#0e1a2b]" : "fill-[#0e1a2b] dark:fill-white"}>{fmt(v, digits)}</text>
                                                </g>
                                            );
                                        })}
                                    </g>
                                ))}
                            </svg>
                        </div>
                    );
                })}
            </div>
            <p className="mt-3 text-[11px] text-muted-foreground">Rows: {rowsName} · Columns: {colsName} · darker = better within each measure</p>
        </Fig>
    );
}

/* ---------- ordered line with optional min-max band ---------- */
export function LineBand({
    title, takeaway, caption, points, min, max, unit = "", yName, xName, digits = 0, bandName,
}: {
    title: string; takeaway?: string; caption?: string;
    points: { x: string; y: number; lo?: number; hi?: number; note?: string }[];
    min: number; max: number; unit?: string; yName: string; xName: string; digits?: number; bandName?: string;
}) {
    const t = useTip();
    const W = 720, H = 260, L = 52, R = 24, T = 16, B = 40;
    const xs = (i: number) => L + (i / (points.length - 1)) * (W - L - R);
    const ys = (v: number) => T + (1 - (v - min) / (max - min)) * (H - T - B);
    const ticks = Array.from({ length: 5 }, (_, i) => min + ((max - min) * i) / 4);
    const hasBand = points.some((p) => p.lo !== undefined);
    const band = hasBand
        ? points.map((p, i) => `${xs(i)},${ys(p.hi!)}`).join(" ") + " " + [...points].reverse().map((p, i) => `${xs(points.length - 1 - i)},${ys(p.lo!)}`).join(" ")
        : "";
    const u = unit ? ` ${unit}` : "";
    return (
        <Fig title={title} takeaway={takeaway} caption={caption} tip={t.tip} boxRef={t.box}
            legend={[{ label: yName, cls: "bg-[#257de0] dark:bg-[#338ced]", shape: "dot" }, ...(hasBand ? [{ label: bandName ?? "range", cls: "bg-[#257de0]/20 dark:bg-[#338ced]/25" }] : [])]}
            table={{ head: [xName, yName, ...(hasBand ? ["min", "max"] : [])], rows: points.map((p) => [p.x, fmt(p.y, digits) + u, ...(hasBand ? [fmt(p.lo!, digits), fmt(p.hi!, digits)] : [])]) }}>
            <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto w-full max-w-[780px]">
                {ticks.map((v) => (
                    <g key={v}>
                        <line x1={L} x2={W - R} y1={ys(v)} y2={ys(v)} className={grid} />
                        <text x={L - 8} y={ys(v) + 4} textAnchor="end" fontSize="11" className={txt}>{fmt(v, 0)}</text>
                    </g>
                ))}
                {hasBand && <polygon points={band} className="fill-[#257de0]/15 dark:fill-[#338ced]/20" />}
                <polyline points={points.map((p, i) => `${xs(i)},${ys(p.y)}`).join(" ")} fill="none" strokeWidth={2} className={C.oursStroke} />
                {points.map((p, i) => (
                    <g key={p.x} {...t.on(<><b>{p.x}</b>: {fmt(p.y, digits)}{u}{p.lo !== undefined ? <> (range {fmt(p.lo, digits)}–{fmt(p.hi!, digits)})</> : null}{p.note ? <><br />{p.note}</> : null}</>)}>
                        <rect x={xs(i) - 30} y={T} width={60} height={H - T - B} fill="transparent" />
                        <circle cx={xs(i)} cy={ys(p.y)} r={5.5} className={C.ours} strokeWidth={2} style={{ stroke: "var(--color-background, hsl(var(--background)))" }} />
                        <text x={xs(i)} y={ys(p.y) - 12} textAnchor="middle" fontSize="12" fontWeight={600} className={ink}>{fmt(p.y, digits)}{unit === "%" ? "%" : ""}</text>
                        <text x={xs(i)} y={H - 16} textAnchor="middle" fontSize="12" className={txt}>{p.x}</text>
                    </g>
                ))}
                <text x={W - R} y={H - 2} textAnchor="end" fontSize="10.5" className={txt}>{xName} →</text>
            </svg>
        </Fig>
    );
}

/* ---------- grouped columns ---------- */
export function Columns({
    title, takeaway, caption, groups, series, values, min = 0, max = 1, digits = 2, refLine,
}: {
    title: string; takeaway?: string; caption?: string; groups: string[]; series: string[]; values: number[][];
    min?: number; max?: number; digits?: number; refLine?: { value: number; label: string };
}) {
    const t = useTip();
    const W = 720, H = 280, L = 46, R = 16, T = 14, B = 36;
    const gw = (W - L - R) / groups.length, bw = Math.min(56, (gw * 0.7) / series.length);
    const ys = (v: number) => T + (1 - (v - min) / (max - min)) * (H - T - B);
    const ticks = Array.from({ length: 5 }, (_, i) => min + ((max - min) * i) / 4);
    return (
        <Fig title={title} takeaway={takeaway} caption={caption} tip={t.tip} boxRef={t.box}
            legend={[...series.map((s, k) => ({ label: s, cls: C.catBg[k] })), ...(refLine ? [{ label: refLine.label, cls: "border-foreground/50", shape: "line" as const }] : [])]}
            table={{ head: ["", ...series], rows: groups.map((g, i) => [g, ...values[i].map((v) => fmt(v, digits))]) }}>
            <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto w-full max-w-[780px]">
                {ticks.map((v) => (
                    <g key={v}>
                        <line x1={L} x2={W - R} y1={ys(v)} y2={ys(v)} className={grid} />
                        <text x={L - 8} y={ys(v) + 4} textAnchor="end" fontSize="11" className={txt}>{fmt(v, 2)}</text>
                    </g>
                ))}
                {groups.map((g, i) => {
                    const gx = L + i * gw + (gw - bw * series.length - 4 * (series.length - 1)) / 2;
                    return (
                        <g key={g}>
                            {series.map((s, k) => {
                                const v = values[i][k], x0 = gx + k * (bw + 4), y0 = ys(v), h = ys(min) - y0;
                                return (
                                    <g key={s} {...t.on(<><b>{g}</b><br />{s}: {fmt(v, digits)}</>)}>
                                        <path d={`M${x0},${y0 + h} V${y0 + 4} Q${x0},${y0} ${x0 + 4},${y0} H${x0 + bw - 4} Q${x0 + bw},${y0} ${x0 + bw},${y0 + 4} V${y0 + h} Z`} className={C.cat[k]} />
                                        <text x={x0 + bw / 2} y={y0 - 6} textAnchor="middle" fontSize="11.5" fontWeight={k === 0 ? 700 : 500} className={k === 0 ? ink : txt}>{fmt(v, digits)}</text>
                                    </g>
                                );
                            })}
                            <text x={L + i * gw + gw / 2} y={H - 12} textAnchor="middle" fontSize="12.5" className={txt}>{g}</text>
                        </g>
                    );
                })}
                {refLine && <line x1={L} x2={W - R} y1={ys(refLine.value)} y2={ys(refLine.value)} strokeDasharray="5 4" className="stroke-foreground/50" />}
            </svg>
        </Fig>
    );
}

/* ---------- stacked distribution bars ---------- */
export function StackedBars({
    title, takeaway, caption, rows, segments, target,
}: {
    title: string; takeaway?: string; caption?: string;
    rows: { label: string; counts: number[]; atLeast?: boolean }[]; segments: string[]; target: number[]; // target = intended segment index (atLeast: that or more)
}) {
    const t = useTip();
    const W = 720, L = 120, R = 60, rowH = 40, T = 6, H = T + rows.length * rowH + 6;
    return (
        <Fig title={title} takeaway={takeaway} caption={caption} tip={t.tip} boxRef={t.box}
            legend={[...segments.map((s, k) => ({ label: s, cls: ["bg-[#cce3fd] dark:bg-[#1b3a5e]", "bg-[#84b9f3] dark:bg-[#1f5a9c]", "bg-[#338ced] dark:bg-[#338ced]", "bg-[#1b64be] dark:bg-[#6aabf1]"][k] })), { label: "intended", cls: "border-foreground", shape: "ring" as const }]}
            table={{ head: ["", ...segments, "intended"], rows: rows.map((r, i) => [r.label, ...r.counts, segments[target[i]] + (r.atLeast ? " or more" : "")]) }}>
            <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto w-full max-w-[780px]">
                {rows.map((r, i) => {
                    const n = r.counts.reduce((a, b) => a + b, 0); let acc = 0; const y = T + i * rowH + 8, h = rowH - 16;
                    const ok = (k: number) => (r.atLeast ? k >= target[i] : k === target[i]);
                    const hit = r.counts.reduce((a, c, k) => a + (ok(k) ? c : 0), 0);
                    return (
                        <g key={r.label}>
                            <text x={L - 12} y={y + h / 2 + 4} textAnchor="end" fontSize="12.5" className={txt}>{r.label}</text>
                            {r.counts.map((c, k) => {
                                if (!c) return null;
                                const x0 = L + (acc / n) * (W - L - R), w = (c / n) * (W - L - R) - 2; acc += c;
                                return (
                                    <g key={k} {...t.on(<><b>{r.label}</b>: {c} of {n} strokes gave {segments[k]}</>)}>
                                        <rect x={x0} y={y} width={w} height={h} rx={3} className="dark:hidden" fill={C.seq[k]} />
                                        <rect x={x0} y={y} width={w} height={h} rx={3} className="hidden dark:block" fill={C.seqDark[k]} />
                                        {ok(k) && <rect x={x0 + 1} y={y + 1} width={w - 2} height={h - 2} rx={3} fill="none" strokeWidth={2} className="stroke-foreground" />}
                                        {w > 22 && <text x={x0 + w / 2} y={y + h / 2 + 4} textAnchor="middle" fontSize="11.5" fontWeight={600} className={k >= 2 ? "fill-white dark:fill-[#0e1a2b]" : "fill-[#0e1a2b] dark:fill-white"}>{c}</text>}
                                    </g>
                                );
                            })}
                            <text x={W - R + 10} y={y + h / 2 + 4} fontSize="12" fontWeight={600} className={ink}>{Math.round((hit / n) * 100)}%</text>
                        </g>
                    );
                })}
            </svg>
        </Fig>
    );
}

/* ---------- dot matrix: one dot per planned event ---------- */
export function DotMatrix({
    title, takeaway, caption, rows, filledName, emptyName,
}: {
    title: string; takeaway?: string; caption?: string;
    rows: { label: string; planned: number; got: number; note?: string }[]; filledName: string; emptyName: string;
}) {
    const t = useTip();
    const per = 16;
    const lines = (n: number) => Math.ceil(n / per);
    const D = 22, L = 120, W = L + per * D + 70;
    let y = 4;
    const layout = rows.map((r) => { const y0 = y; y += lines(r.planned) * D + 10; return y0; });
    return (
        <Fig title={title} takeaway={takeaway} caption={caption} tip={t.tip} boxRef={t.box}
            legend={[{ label: filledName, cls: "bg-[#257de0] dark:bg-[#338ced]", shape: "dot" }, { label: emptyName, cls: "border-[#8c8c8c] dark:border-[#6b6b6b]", shape: "ring" }]}
            table={{ head: ["", "planned", filledName, "share"], rows: rows.map((r) => [r.label, r.planned, r.got, `${Math.round((r.got / r.planned) * 100)}%`]) }}>
            <svg viewBox={`0 0 ${W} ${y}`} className="w-full max-w-[640px]">
                {rows.map((r, i) => (
                    <g key={r.label} {...t.on(<><b>{r.label}</b>: {r.got} of {r.planned} planned hits sounded{r.note ? <><br />{r.note}</> : null}</>)}>
                        <rect x={0} y={layout[i] - 2} width={W} height={lines(r.planned) * D + 4} fill="transparent" />
                        <text x={L - 12} y={layout[i] + D / 2 + 4} textAnchor="end" fontSize="12.5" className={txt}>{r.label}</text>
                        {Array.from({ length: r.planned }, (_, k) => (
                            <circle key={k} cx={L + (k % per) * D + D / 2} cy={layout[i] + Math.floor(k / per) * D + D / 2} r={7}
                                className={k < r.got ? C.ours : "fill-none stroke-[#8c8c8c] dark:stroke-[#6b6b6b]"} strokeWidth={k < r.got ? 0 : 1.5} />
                        ))}
                        <text x={L + Math.min(r.planned, per) * D + 10} y={layout[i] + D / 2 + 4} fontSize="12" fontWeight={600} className={ink}>{r.got}/{r.planned}</text>
                    </g>
                ))}
            </svg>
        </Fig>
    );
}
