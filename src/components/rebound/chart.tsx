"use client";

import React, { useState } from "react";

/* Horizontal bar charts for the Rebound write-up.
 * One panel = one measure on one axis (never two scales in one panel).
 * Roles: "ours" = the method the section argues for (blue), "base" = baselines (gray),
 * "ref" = a reference outcome such as real motion (outlined).
 * Colors follow the reference data-viz palette, light and dark steps, via Tailwind dark: (site uses a class toggle). */

export type Bar = { label: string; value: number; role?: "ours" | "base" | "ref"; note?: string };
export type Panel = {
    title: string;
    unit?: string;
    data: Bar[];
    min?: number;
    max?: number;
    refLine?: { value: number; label: string };
    better?: "higher" | "lower";
    digits?: number;
};

const fmt = (v: number, d = 2) => (Math.abs(v) >= 100 || d === 0 ? v.toFixed(0) : v.toFixed(d)).replace("-", "−");

function PanelView({ p }: { p: Panel }) {
    const [hover, setHover] = useState<number | null>(null);
    const vals = p.data.map((b) => b.value).concat(p.refLine ? [p.refLine.value] : []);
    const lo = p.min ?? Math.min(0, ...vals);
    const hi = p.max ?? Math.max(...vals) * 1.08;
    const pos = (v: number) => ((v - lo) / (hi - lo)) * 84; // keep 16 % free for value labels
    const zero = pos(0);
    return (
        <div className="min-w-0">
            <div className="mb-3 flex items-baseline justify-between gap-2">
                <p className="text-sm font-semibold text-foreground">{p.title}</p>
                {p.better && (
                    <p className="shrink-0 text-[11px] text-muted-foreground">
                        {p.better === "higher" ? "higher is better →" : "← lower is better"}
                    </p>
                )}
            </div>
            <div className="relative">
                {p.refLine && (
                    <div className="pointer-events-none absolute inset-0 z-10 flex gap-2">
                        <span className="w-[40%] shrink-0" />
                        <span className="relative flex-1">
                            <span
                                className="absolute -top-1 -bottom-1 border-l border-dashed border-foreground/50"
                                style={{ left: `${pos(p.refLine.value)}%` }}
                            >
                                <span className="absolute -bottom-4 left-1 whitespace-nowrap text-[10.5px] text-muted-foreground">
                                    {p.refLine.label}
                                </span>
                            </span>
                        </span>
                    </div>
                )}
                <ul className={"!mb-0 !space-y-1.5 !pl-0 " + (p.refLine ? "pb-4" : "")}>
                    {p.data.map((b, i) => {
                        const w = Math.abs(pos(b.value) - zero);
                        const left = b.value < 0 ? pos(b.value) : zero;
                        const role = b.role ?? "base";
                        return (
                            <li
                                key={b.label}
                                className="relative !pl-0 before:!content-none flex items-center gap-2 text-xs"
                                onMouseEnter={() => setHover(i)}
                                onMouseLeave={() => setHover(null)}
                                onFocus={() => setHover(i)}
                                onBlur={() => setHover(null)}
                                tabIndex={0}
                            >
                                <span className="w-[40%] shrink-0 truncate text-right text-muted-foreground" title={b.label}>
                                    {b.label}
                                </span>
                                <span className="relative h-5 flex-1">
                                    <span className="absolute inset-y-0 border-l border-foreground/25" style={{ left: `${zero}%` }} />
                                    <span
                                        className={
                                            "absolute inset-y-[3px] transition-opacity " +
                                            (b.value < 0 ? "rounded-l-[4px] " : "rounded-r-[4px] ") +
                                            (role === "ours"
                                                ? "bg-[#257de0] dark:bg-[#338ced]"
                                                : role === "ref"
                                                  ? "border-2 border-[#8c8c8c] bg-transparent dark:border-[#6b6b6b]"
                                                  : "bg-[#8c8c8c] dark:bg-[#6b6b6b]") +
                                            (hover !== null && hover !== i ? " opacity-50" : "")
                                        }
                                        style={{ left: `${left}%`, width: `${Math.max(w, 0.6)}%` }}
                                    />
                                    <span
                                        className={
                                            "absolute top-1/2 -translate-y-1/2 whitespace-nowrap tabular-nums " +
                                            (role === "ours" ? "font-semibold text-foreground" : "text-muted-foreground")
                                        }
                                        style={
                                            b.value < 0
                                                ? { right: `${100 - left + 1.5}%` }
                                                : { left: `calc(${left + w}% + 6px)` }
                                        }
                                    >
                                        {fmt(b.value, p.digits)}
                                        {p.unit ? ` ${p.unit}` : ""}
                                    </span>
                                    {hover === i && b.note && (
                                        <span className="absolute bottom-full left-1/4 z-20 mb-1 w-max max-w-[260px] rounded-md border border-muted bg-background px-2.5 py-1.5 text-[11px] leading-snug text-foreground shadow-lg">
                                            <span className="font-semibold">{b.label}</span>: {b.note}
                                        </span>
                                    )}
                                </span>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </div>
    );
}

export function ChartFigure({
    title,
    takeaway,
    panels,
    caption,
    legend = true,
    cols,
}: {
    title: string;
    takeaway?: string;
    panels: Panel[];
    caption?: string;
    legend?: boolean;
    cols?: 1 | 2 | 3 | 4;
}) {
    const n = cols ?? Math.min(panels.length, 2);
    const grid = { 1: "", 2: "md:grid-cols-2", 3: "md:grid-cols-3", 4: "md:grid-cols-2 xl:grid-cols-4" }[n];
    const hasRef = panels.some((p) => p.data.some((b) => b.role === "ref"));
    return (
        <figure className="my-8 rounded-2xl border border-muted bg-muted/5 p-5 sm:p-6">
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                    <p className="text-base font-semibold text-foreground">{title}</p>
                    {takeaway && <p className="mt-1 text-sm text-muted-foreground">{takeaway}</p>}
                </div>
                {legend && (
                    <div className="flex shrink-0 flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
                        <span className="flex items-center gap-1.5">
                            <span className="h-2.5 w-2.5 rounded-[2px] bg-[#257de0] dark:bg-[#338ced]" /> Rebound
                        </span>
                        <span className="flex items-center gap-1.5">
                            <span className="h-2.5 w-2.5 rounded-[2px] bg-[#8c8c8c] dark:bg-[#6b6b6b]" /> baseline
                        </span>
                        {hasRef && (
                            <span className="flex items-center gap-1.5">
                                <span className="h-2.5 w-2.5 rounded-[2px] border-2 border-[#8c8c8c] dark:border-[#6b6b6b]" /> reference
                            </span>
                        )}
                    </div>
                )}
            </div>
            <div className={`grid grid-cols-1 gap-x-10 gap-y-8 ${grid}`}>
                {panels.map((p) => (
                    <PanelView key={p.title} p={p} />
                ))}
            </div>
            <details className="mt-5 text-xs text-muted-foreground">
                <summary className="cursor-pointer select-none">Table view</summary>
                <table className="mt-2 w-full border-collapse text-left tabular-nums">
                    <thead>
                        <tr className="border-b border-muted">
                            <th className="py-1 pr-3 font-medium">Measure</th>
                            <th className="py-1 pr-3 font-medium">Condition</th>
                            <th className="py-1 font-medium">Value</th>
                        </tr>
                    </thead>
                    <tbody>
                        {panels.flatMap((p) =>
                            p.data.map((b) => (
                                <tr key={p.title + b.label} className="border-b border-muted/40">
                                    <td className="py-1 pr-3">{p.title}</td>
                                    <td className="py-1 pr-3">{b.label}</td>
                                    <td className="py-1">
                                        {fmt(b.value, p.digits)}
                                        {p.unit ? ` ${p.unit}` : ""}
                                    </td>
                                </tr>
                            )),
                        )}
                    </tbody>
                </table>
            </details>
            {caption && <figcaption className="mt-3 text-xs leading-relaxed text-muted-foreground/70">{caption}</figcaption>}
        </figure>
    );
}

export function StatRow({ stats }: { stats: { value: string; label: string }[] }) {
    return (
        <div className="my-6 grid grid-cols-2 gap-3 md:grid-cols-4">
            {stats.map((s) => (
                <div key={s.label} className="rounded-xl border border-muted bg-muted/5 px-4 py-3">
                    <p className="text-2xl font-semibold tabular-nums text-foreground">{s.value}</p>
                    <p className="mt-1 text-xs leading-snug text-muted-foreground">{s.label}</p>
                </div>
            ))}
        </div>
    );
}
