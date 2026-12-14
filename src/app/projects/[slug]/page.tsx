import { DATA, IProjectData } from "@/app/data";
import { Navbar, Footer, Contact } from "@/components/sections";
import { ProjectHeader } from "@/components/sections/project-header";
import { MDXRemote } from "next-mdx-remote/rsc";
import Image from "next/image";
import { notFound } from "next/navigation";
import { readFileSync, existsSync } from "fs";
import path from "path";
import React from "react";
import { CursorManager } from "@/components/ui/cursor-manager";
import { ChartFigure, StatRow } from "@/components/rebound/chart";
import { FlipBook } from "@/components/rebound/flipbook";
import { Dumbbell, HeatGrid, LineBand, Columns, StackedBars, DotMatrix } from "@/components/rebound/charts2";
import { References } from "@/components/rebound/references";

/** A video or image that may not be uploaded yet: if the file is missing from /public it renders a labelled placeholder,
 *  so the page layout is ready before the media is. srcDark (optional) is shown in dark mode instead of src. */
function MediaSlot({
    src,
    srcDark,
    label,
    caption,
    aspect = "video",
    controls = true,
    poster,
    plain = false,
}: {
    src: string;
    srcDark?: string;
    label?: string;
    caption?: string;
    aspect?: "video" | "square" | "portrait" | "wide" | "auto";
    controls?: boolean;
    poster?: string;
    plain?: boolean;
}) {
    const has = (s?: string) => !!s && existsSync(path.join(process.cwd(), "public", s));
    const ar = { video: "aspect-video", square: "aspect-square", portrait: "aspect-[3/4]", wide: "aspect-[21/9]", auto: "h-auto" }[aspect];
    // plain: no frame, for transparent diagrams that sit directly on the page
    const frame = plain ? "" : "rounded-xl border border-muted shadow-lg";
    const isVideo = (s: string) => /\.(mp4|webm|mov)$/i.test(s);
    const one = (s: string, cls: string) =>
        isVideo(s) ? (
            <video key={s} src={s} poster={poster} autoPlay loop muted playsInline controls={controls} className={`w-full ${ar} ${frame} object-cover ${cls}`} />
        ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={s} src={s} alt={caption ?? label ?? ""} className={`w-full ${ar} ${frame} object-contain ${cls}`} />
        );
    return (
        <figure className="m-0 min-w-0">
            {has(src) ? (
                has(srcDark) ? (
                    <>
                        {one(src, "dark:hidden")}
                        {one(srcDark!, "hidden dark:block")}
                    </>
                ) : (
                    one(src, "")
                )
            ) : (
                <div className={`flex w-full ${ar} flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-muted-foreground/30 bg-muted/5 px-4 text-center`}>
                    <span className="text-sm font-medium text-muted-foreground">{label ?? caption ?? "Media"}</span>
                    <span className="text-[11px] text-muted-foreground/60">coming soon · {src.split("/").pop()}</span>
                </div>
            )}
            {caption && <figcaption className="mt-2 text-center text-xs tracking-wide text-muted-foreground/60">{caption}</figcaption>}
        </figure>
    );
}

const sizeMap: Record<string, string> = {
    sm:   "max-w-[420px]",
    md:   "max-w-[680px]",
    lg:   "max-w-[900px]",
    xl:   "max-w-[1100px]",
    full: "max-w-none",
};

const mdxComponents = {
    h2: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
        <h2 {...props} className="text-2xl font-semibold mt-10 mb-5 text-primary/90 flex items-center gap-3" />
    ),
    h3: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
        <h3 {...props} className="text-lg font-medium mt-8 mb-3 text-primary/80" />
    ),
    p: (props: React.HTMLAttributes<HTMLParagraphElement>) => (
        <p {...props} className="text-muted-foreground leading-relaxed mb-4 text-base" />
    ),
    ul: (props: React.HTMLAttributes<HTMLUListElement>) => (
        <ul {...props} className="space-y-2 mb-6 text-muted-foreground list-none pl-0" />
    ),
    li: (props: React.HTMLAttributes<HTMLLIElement>) => (
        <li {...props} className="relative pl-5 leading-relaxed before:content-['–'] before:absolute before:left-0 before:text-muted-foreground/50" />
    ),
    strong: (props: React.HTMLAttributes<HTMLElement>) => (
        <strong {...props} className="text-primary font-semibold" />
    ),
    video: (props: React.VideoHTMLAttributes<HTMLVideoElement>) => (
        <video
            autoPlay loop muted playsInline
            {...props}
            className={`w-full rounded-xl border border-muted my-6 shadow-lg ${props.className ?? ""}`}
        />
    ),
    img: (props: React.ImgHTMLAttributes<HTMLImageElement>) => (
        <span className="block my-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
                {...props}
                alt={props.alt ?? ""}
                className={`w-full rounded-xl border border-muted shadow-lg ${props.className ?? ""}`}
            />
            {props.alt && (
                <span className="block mt-2 text-center text-xs text-muted-foreground/60 tracking-wide">
                    {props.alt}
                </span>
            )}
        </span>
    ),
    hr: () => <hr className="border-muted my-12" />,
    pre: (props: React.HTMLAttributes<HTMLPreElement>) => (
        <pre {...props} className="bg-[#1e1e1e] text-blue-300 p-6 rounded-2xl border border-white/10 my-8 font-mono text-sm overflow-x-auto shadow-xl" />
    ),
    code: (props: React.HTMLAttributes<HTMLElement>) => (
        <code {...props} className="font-mono text-sm" />
    ),
    ChartFigure,
    Dumbbell,
    HeatGrid,
    LineBand,
    Columns,
    StackedBars,
    DotMatrix,
    StatRow,
    FlipBook,
    References,
    MediaSlot,
    /** Grid of MediaSlots. cols 2 | 3 | 4. */
    MediaGrid: ({ children, cols = 2 }: { children: React.ReactNode; cols?: 2 | 3 | 4 }) => (
        <div className={`my-6 grid grid-cols-1 gap-4 ${cols === 3 ? "sm:grid-cols-3" : cols === 4 ? "sm:grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-2"}`}>{children}</div>
    ),
    /** Highlighted panel for the live EMG streaming demo. */
    LivePanel: ({ title, children }: { title: string; children: React.ReactNode }) => (
        <section className="my-8 rounded-2xl border border-[#ec4647]/40 bg-[#ec4647]/[0.04] p-5 sm:p-6">
            <div className="mb-4 flex items-center gap-2">
                <span className="relative flex h-2.5 w-2.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#ec4647] opacity-60" />
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#ec4647]" />
                </span>
                <span className="text-xs font-semibold tracking-[0.14em] text-[#d63b3c] dark:text-[#eb6263]">LIVE EMG STREAM</span>
                <span className="text-sm font-semibold text-foreground">· {title}</span>
            </div>
            {children}
        </section>
    ),
    Grid: ({ children }: { children: React.ReactNode }) => (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-8">{children}</div>
    ),
    Note: ({ children }: { children: React.ReactNode }) => (
        <div className="my-6 p-5 bg-muted/10 border border-dashed border-muted-foreground/30 rounded-2xl text-muted-foreground text-sm leading-relaxed">
            {children}
        </div>
    ),
    ExplodedGallery: () => (
        <div
            style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                gap: "8px",
                width: "100%",
                maxWidth: "100%",
                margin: "24px 0",
                justifyItems: "center",
                padding: 0,
                boxSizing: "border-box",
            }}
        >
            {[
                { src: "/media/projects/vocal2piano/WhiteKEY_Explosion.gif", label: "White-Key Finger" },
                { src: "/media/projects/vocal2piano/BlackKEY_Explosion.gif", label: "Black-Key Finger" },
                { src: "/media/projects/vocal2piano/cArriage_Explosion.gif", label: "Carriage" },
            ].map(({ src, label }) => (
                <figure key={label} style={{ margin: 0, minWidth: 0, textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", width: "100%", maxWidth: "440px" }}>
                    <img
                        src={src}
                        alt={label}
                        style={{
                            display: "block",
                            width: "100%",
                            maxWidth: "440px",
                            height: "auto",
                            aspectRatio: "800 / 450",
                            objectFit: "contain",
                        }}
                    />
                    <figcaption style={{ fontSize: "12px", marginTop: "8px" }}>{label}</figcaption>
                </figure>
            ))}
        </div>
    ),
    /** Sized video — defaults to full width.
     *  <Video src="..." size="sm|md|lg|xl|full" /> */
    Video: ({
        src,
        size = "full",
        caption,
    }: {
        src: string;
        size?: "sm" | "md" | "lg" | "xl" | "full";
        caption?: string;
    }) => (
        <div className={`my-6 mx-auto ${sizeMap[size] ?? sizeMap.full}`}>
            <video
                src={src}
                autoPlay loop muted playsInline controls
                className="w-full aspect-video rounded-xl border border-muted shadow-lg"
            />
            {caption && (
                <p className="mt-2 text-center text-xs text-muted-foreground/60 tracking-wide">
                    {caption}
                </p>
            )}
        </div>
    ),
    /** Single centered diagram.
     *  <Diagram src="..." caption="..." size="sm|md|lg|xl|full" /> */
    Diagram: ({
        src,
        caption,
        size = "lg",
    }: {
        src: string;
        caption?: string;
        size?: "sm" | "md" | "lg" | "xl" | "full";
    }) => (
        <div className={`my-8 mx-auto ${sizeMap[size] ?? sizeMap.lg}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={caption ?? ""} className="w-full rounded-xl border border-muted shadow-lg" />
            {caption && (
                <p className="mt-2 text-center text-xs text-muted-foreground/60 tracking-wide">
                    {caption}
                </p>
            )}
        </div>
    ),
    /** Text on the left, diagram pinned to the right.
     *  On mobile the diagram drops below the text.
     *  diagramWidth controls the right column flex-basis (default "40%").
     *  flip={true} puts the diagram on the left instead.
     *
     *  <TextDiagram src="..." caption="..." diagramWidth="38%" flip={false}>
     *    Prose goes here as children...
     *  </TextDiagram> */
    TextDiagram: ({
        src,
        caption,
        diagramWidth = "40%",
        flip = false,
        children,
    }: {
        src: string;
        caption?: string;
        diagramWidth?: string;
        flip?: boolean;
        children: React.ReactNode;
    }) => {
        const textBasis = `${100 - parseInt(diagramWidth)}%`;
        const diagram = (
            <div style={{ flex: `1 1 ${diagramWidth}`, minWidth: 0 }} className="mt-1">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt={caption ?? ""} className="w-full rounded-xl border border-muted shadow-lg" />
                {caption && (
                    <p className="mt-2 text-center text-xs text-muted-foreground/60 tracking-wide">
                        {caption}
                    </p>
                )}
            </div>
        );
        const text = (
            <div style={{ flex: `1 1 ${textBasis}`, minWidth: 0 }}>
                {children}
            </div>
        );
        return (
            <div className="my-6 flex flex-col md:flex-row gap-8 items-start">
                {flip ? <>{diagram}{text}</> : <>{text}{diagram}</>}
            </div>
        );
    },
    /** Two diagrams side by side.
     *  <DiagramPair leftSrc="..." leftCaption="..." rightSrc="..." rightCaption="..." leftWeight="60%" /> */
    DiagramPair: ({
        leftSrc,
        leftCaption,
        rightSrc,
        rightCaption,
        leftWeight = "60%",
    }: {
        leftSrc: string;
        leftCaption?: string;
        rightSrc: string;
        rightCaption?: string;
        leftWeight?: string;
    }) => (
        <div className="my-8 flex flex-col md:flex-row gap-6 items-start">
            <div style={{ flex: `1 1 ${leftWeight}`, minWidth: 0 }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={leftSrc} alt={leftCaption ?? ""} className="w-full rounded-xl border border-muted shadow-lg" />
                {leftCaption && (
                    <p className="mt-2 text-center text-xs text-muted-foreground/60 tracking-wide">
                        {leftCaption}
                    </p>
                )}
            </div>
            <div style={{ flex: `1 1 ${(100 - parseInt(leftWeight)).toString()}%`, minWidth: 0 }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={rightSrc} alt={rightCaption ?? ""} className="w-full rounded-xl border border-muted shadow-lg" />
                {rightCaption && (
                    <p className="mt-2 text-center text-xs text-muted-foreground/60 tracking-wide">
                        {rightCaption}
                    </p>
                )}
            </div>
        </div>
    ),
    /** Two videos side by side with optional captions.
     *  <VideoPair leftSrc="..." leftCaption="..." rightSrc="..." rightCaption="..." /> */
    VideoPair: ({
        leftSrc,
        leftCaption,
        rightSrc,
        rightCaption,
    }: {
        leftSrc: string;
        leftCaption?: string;
        rightSrc: string;
        rightCaption?: string;
    }) => (
        <div className="my-6 flex flex-col md:flex-row gap-4 items-start">
            <div style={{ flex: "1 1 50%", minWidth: 0 }}>
                <video
                    src={leftSrc}
                    autoPlay loop muted playsInline controls
                    className="w-full aspect-video rounded-xl border border-muted shadow-lg"
                />
                {leftCaption && (
                    <p className="mt-2 text-center text-xs text-muted-foreground/60 tracking-wide">
                        {leftCaption}
                    </p>
                )}
            </div>
            <div style={{ flex: "1 1 50%", minWidth: 0 }}>
                <video
                    src={rightSrc}
                    autoPlay loop muted playsInline controls
                    className="w-full aspect-video rounded-xl border border-muted shadow-lg"
                />
                {rightCaption && (
                    <p className="mt-2 text-center text-xs text-muted-foreground/60 tracking-wide">
                        {rightCaption}
                    </p>
                )}
            </div>
        </div>
    ),
};

export async function generateStaticParams() {
    return Object.values(DATA.PROJECTS)
        .filter((p: IProjectData) => p.SLUG)
        .map((project: IProjectData) => ({ slug: project.SLUG }));
}

export default async function ProjectDetail({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;

    const projectEntry = Object.entries(DATA.PROJECTS).find(
        ([_, value]) => (value as IProjectData).SLUG === slug
    );
    if (!projectEntry) notFound();

    const projectName = projectEntry[0];
    const project = projectEntry[1] as IProjectData;

    const mdxPath = path.join(process.cwd(), "src/content/projects", `${slug}.mdx`);
    const mdxSource = existsSync(mdxPath) ? readFileSync(mdxPath, "utf-8") : null;

    return (
        <>
            <Navbar />

            <main className="flex flex-col items-center gap-12 px-5 py-8 sm:px-8 lg:px-16 w-full">
                <div className="w-full">

                    <ProjectHeader projectName={projectName} project={project} />

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start mt-4 mb-16">
                        <div className="flex flex-col gap-3 font-normal text-muted-foreground text-base text-justify leading-relaxed">
                            {project.DESCRIPTION.map((desc, i) => {
                                if (/<(a|em)[\s>]/i.test(desc)) {
                                    return (
                                        <span
                                            key={i}
                                            dangerouslySetInnerHTML={{ __html: desc }}
                                            className="block [&_a]:inline-flex [&_a]:items-center [&_a]:justify-center [&_a]:align-middle [&_a]:text-primary [&_a]:hover:text-primary/80 [&_a]:transition-colors [&_a]:rounded-full"
                                        />
                                    );
                                }

                                return <span key={i}>{desc}</span>;
                            })}
                        </div>

                        <div className="relative aspect-video w-full rounded-xl overflow-hidden border border-muted bg-muted/20 shadow-xl h-fit self-start">
                            {typeof project.IMAGE === "string" &&
                            (project.IMAGE.endsWith(".mp4") || project.IMAGE.endsWith(".webm")) ? (
                                <video
                                    src={project.IMAGE}
                                    autoPlay loop muted playsInline
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <Image
                                    src={project.IMAGE as any}
                                    alt={projectName}
                                    fill
                                    className="object-cover"
                                    priority
                                />
                            )}
                        </div>
                    </div>

                    {mdxSource && (
                        <article className="border-t border-muted pt-4 max-w-none animate-in fade-in slide-in-from-bottom-4 duration-700">
                            <MDXRemote source={mdxSource} components={mdxComponents as any} options={{ blockJS: false, blockDangerousJS: true }} />
                        </article>
                    )}
                </div>

                <Contact data={DATA.HEADER} />
                <Footer />
            </main>

            <CursorManager />
        </>
    );
}