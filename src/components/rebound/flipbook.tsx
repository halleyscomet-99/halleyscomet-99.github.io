"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { ChevronLeft, ChevronRight, Download } from "lucide-react";

/* Single-page manual viewer with a media column.
 * Pages are images p01.webp ... in lightDir / darkDir; the edition follows the site's light / dark mode.
 * Turning a page flips it up off its top edge, like a calendar; the flip is clipped to the page box so it never covers
 * the media beside it.
 * Desktop: the left column holds two 16:9 tiles, a fixed film on top and the exploded view of the chapter being read
 * below; the column widths are set so the two tiles together are exactly as tall as the page. */

type Chapter = { label: string; page: number };
type Media = { label: string; src: string; srcDark?: string; poster?: string; note?: string };
type Aside = Media & { from: number; to: number };

const isVideo = (s: string) => /\.(mp4|webm|mov)$/i.test(s);

function Tile({ m, dark, controls = false }: { m: Media; dark: boolean; controls?: boolean }) {
    const src = dark && m.srcDark ? m.srcDark : m.src;
    const [missing, setMissing] = useState(false);
    const ref = React.useRef<HTMLImageElement>(null);
    useEffect(() => {
        setMissing(false);
        const im = ref.current; // the error may fire before hydration, so check the loaded state too
        if (im && im.complete && im.naturalWidth === 0) setMissing(true);
    }, [src]);
    return (
        <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-muted bg-[#16171b] shadow-lg md:aspect-auto md:min-h-0 md:flex-1">
            {missing ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 px-4 text-center">
                    <span className="text-sm font-medium text-neutral-300">{m.label}</span>
                    <span className="text-[11px] text-neutral-500">coming soon · {src.split("/").pop()}</span>
                </div>
            ) : isVideo(src) ? (
                <video key={src} src={src} poster={m.poster} autoPlay loop muted playsInline controls={controls}
                    onError={() => setMissing(true)} className="absolute inset-0 h-full w-full object-cover" />
            ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img ref={ref} key={src} src={src} alt={m.label} onError={() => setMissing(true)} className="absolute inset-0 h-full w-full object-contain" />
            )}
            <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
                {m.label}
            </span>
        </div>
    );
}

export function FlipBook({
    pages,
    lightDir,
    darkDir,
    lightPdf,
    darkPdf,
    chapters = [],
    asides = [],
    film,
    ratio = 702 / 993,
}: {
    pages: number;
    lightDir: string;
    darkDir: string;
    lightPdf?: string;
    darkPdf?: string;
    chapters?: Chapter[];
    asides?: Aside[];
    film?: Media;
    ratio?: number;
}) {
    const { resolvedTheme } = useTheme();
    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);
    const dark = mounted && resolvedTheme === "dark";
    const dir = dark ? darkDir : lightDir;
    const src = (i: number) => `${dir}/p${String(i + 1).padStart(2, "0")}.webp`;

    const [p, setP] = useState(0); // 0-indexed page
    const [turn, setTurn] = useState<null | { dir: 1 | -1; to: number }>(null);
    const [phase, setPhase] = useState(false);

    const go = useCallback(
        (to: number) => {
            to = Math.max(0, Math.min(pages - 1, to));
            if (turn || to === p) return;
            setTurn({ dir: to > p ? 1 : -1, to });
            setPhase(false);
            requestAnimationFrame(() => requestAnimationFrame(() => setPhase(true)));
            window.setTimeout(() => {
                setP(to);
                setTurn(null);
                setPhase(false);
            }, 650);
        },
        [p, pages, turn],
    );

    useEffect(() => {
        const k = (e: KeyboardEvent) => {
            const el = document.activeElement as HTMLElement | null;
            if (!el?.closest?.("[data-flipbook]")) return;
            if (e.key === "ArrowRight") go(p + 1);
            if (e.key === "ArrowLeft") go(p - 1);
        };
        window.addEventListener("keydown", k);
        return () => window.removeEventListener("keydown", k);
    }, [go, p]);

    // forward: the current page lifts away over the next one; backward: the previous page comes back down
    const under = turn ? (turn.dir === 1 ? turn.to : p) : p;
    const leaf = turn ? (turn.dir === 1 ? p : turn.to) : null;
    const UP = 92; // degrees; just past edge-on, then the leaf is gone
    const rot = turn ? (turn.dir === 1 ? (phase ? UP : 0) : phase ? 0 : UP) : 0;

    const shown = turn ? turn.to : p;
    const page1 = shown + 1;
    const aside = asides.find((a) => page1 >= a.from && page1 <= a.to) ?? asides[0];
    const chapter = [...chapters].reverse().find((c) => page1 >= c.page);
    const pdf = dark ? darkPdf : lightPdf;

    // two stacked 16:9 tiles of width L are 2 * 9/16 * L tall; a page of width R is R / ratio tall -> R = 1.125 * ratio * L
    const tiles = (film ? 1 : 0) + (aside ? 1 : 0);
    const cols = tiles ? `minmax(0,1fr) minmax(0,${(tiles * 9 / 16) * ratio}fr)` : "minmax(0,1fr)";

    const btn =
        "rounded-full border border-muted p-1.5 text-muted-foreground transition-colors hover:text-foreground disabled:opacity-30";

    return (
        <div data-flipbook tabIndex={0} className="my-8 outline-none" style={{ ["--fb-cols" as string]: cols }}>
            {chapters.length > 0 && (
                <div className="mb-4 flex flex-wrap gap-2">
                    {chapters.map((c) => (
                        <button
                            key={c.label}
                            onClick={() => go(c.page - 1)}
                            className={
                                "rounded-full border px-3 py-1 text-xs transition-colors " +
                                (chapter?.label === c.label
                                    ? "border-primary bg-primary text-primary-foreground"
                                    : "border-muted text-muted-foreground hover:border-primary/60 hover:text-foreground")
                            }
                        >
                            {c.label}
                        </button>
                    ))}
                </div>
            )}

            <div className="grid grid-cols-1 gap-4 md:[grid-template-columns:var(--fb-cols)]">
                {/* film + exploded view of the current chapter; on desktop it fills exactly the page's height */}
                {tiles > 0 && (
                    <div className="relative order-2 md:order-1">
                        <div className="flex flex-col gap-4 md:absolute md:inset-0">
                            {film && <Tile m={film} dark={dark} controls />}
                            {aside && <Tile m={aside} dark={dark} />}
                        </div>
                    </div>
                )}

                {/* the manual, one page at a time */}
                <div className="order-1 md:order-2">
                    <div className="relative w-full overflow-hidden rounded-xl [perspective:2200px]" style={{ aspectRatio: `${ratio}` }}>
                        <button
                            aria-label="Next page"
                            onClick={(e) => {
                                const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
                                go(e.clientX - r.left < r.width / 3 ? p - 1 : p + 1);
                            }}
                            className="absolute inset-0 overflow-hidden rounded-xl shadow-lg ring-1 ring-muted"
                        >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={src(under)} alt={`Manual page ${under + 1}`} draggable={false} className="h-full w-full select-none object-cover" />
                        </button>
                        {leaf !== null && (
                            <div
                                className="pointer-events-none absolute inset-0"
                                style={{
                                    transformOrigin: "center top",
                                    transform: `rotateX(${rot}deg)`,
                                    opacity: rot > 80 ? 0 : 1,
                                    transition: phase ? "transform 0.62s cubic-bezier(.45,.05,.25,1), opacity 0.62s ease-in" : "none",
                                }}
                            >
                                <div className="absolute inset-0 overflow-hidden rounded-xl shadow-2xl">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src={src(leaf)} alt="" draggable={false} className="h-full w-full object-cover" />
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* captions under both columns, on one line */}
                {tiles > 0 && (
                    <p className="order-3 m-0 text-xs leading-relaxed text-muted-foreground/70">
                        {aside ? (
                            <>
                                <span className="font-medium text-foreground">{aside.label}</span>
                                {aside.note ? ` · ${aside.note}` : ""}
                            </>
                        ) : null}
                    </p>
                )}
                <div className="order-1 flex flex-wrap items-center justify-center gap-3 text-xs text-muted-foreground md:order-3">
                    <button onClick={() => go(p - 1)} disabled={p === 0} className={btn} aria-label="Previous page">
                        <ChevronLeft size={16} />
                    </button>
                    <span className="min-w-[80px] text-center tabular-nums">
                        {p === 0 ? "Cover" : `Page ${p + 1}`} / {pages}
                    </span>
                    <button onClick={() => go(p + 1)} disabled={p === pages - 1} className={btn} aria-label="Next page">
                        <ChevronRight size={16} />
                    </button>
                    {pdf && (
                        <a
                            href={pdf}
                            target="_blank"
                            rel="noreferrer"
                            className="ml-1 flex items-center gap-1 rounded-full border border-muted px-3 py-1 transition-colors hover:text-foreground"
                        >
                            <Download size={13} /> PDF
                        </a>
                    )}
                </div>
            </div>
        </div>
    );
}
