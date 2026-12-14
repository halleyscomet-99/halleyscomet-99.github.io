import React from "react";

export type Ref = { authors: string; title: string; venue: string; year: string; url?: string; use?: string };

/* Plain numbered reference list (one column, hanging numbers).
 * Entry n gets the anchor #ref-n, so [n](#ref-n) links in the text jump here. */
export function References({ items }: { items: Ref[] }) {
    return (
        <ol className="!mb-0 mt-2 !space-y-0 border-t border-muted !pl-0">
            {items.map((r, i) => (
                <li
                    key={i}
                    id={`ref-${i + 1}`}
                    className="grid scroll-mt-24 grid-cols-[2.25rem_1fr] border-b border-muted/60 py-3 !pl-0 text-[13px] leading-relaxed before:!content-none target:bg-muted/10"
                >
                    <span className="pt-px font-mono text-xs tabular-nums text-muted-foreground/70">[{i + 1}]</span>
                    <span className="min-w-0 text-muted-foreground">
                        {r.authors}.{" "}
                        {r.url ? (
                            <a
                                href={r.url}
                                target="_blank"
                                rel="noreferrer"
                                className="text-foreground underline decoration-muted-foreground/30 underline-offset-2 transition-colors hover:decoration-foreground"
                            >
                                {r.title}
                            </a>
                        ) : (
                            <span className="text-foreground">{r.title}</span>
                        )}
                        . <em>{r.venue}</em>, {r.year}.
                        {r.use && <span className="block text-xs text-muted-foreground/60">Used for {r.use}.</span>}
                    </span>
                </li>
            ))}
        </ol>
    );
}
