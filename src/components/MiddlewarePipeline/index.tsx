import { useLayoutEffect, useRef, useState } from "react";
import Sheet from "../Sheet";
import type { SheetContent } from "../Sheet/ISheet";
import type { Stage } from "./IMiddlewarePipeline";
import './index.css';
import clsx from "clsx";
import { FlowIcon } from "../Sheet/icons";

const sheetContent: SheetContent = {
    title: "SECTION 01",
    subTitle: "SERVER.TS",
    header: "The middleware pipeline",
    description:
        "Every request falls through the same eight layers, in this order. Order is the design: the global rate limiter sits above the routers so abuse never reaches a DB-heavy handler.",
    buttonText: "Send request",
    footNote: "The global limiter is only a coarse volume cap per IP. The precise limits live on the routes: signup and login have their own (section 04), and /entries runs authentication first, then a per-user limiter, because only then does req.user exist. In production the app trusts a fixed number of proxy hops in X-Forwarded-For, so req.ip is the real client and not the load balancer; in dev it trusts none, so a client can't fake that header to dodge IP limits."
};

const stages: Stage[] = [
    {
        title: "express.json()",
        description: "parses json bodies into req.body",
        category: "PARSING",
    },
    {
        title: "express.urlencoded({ extended: true })",
        description: "parses form-encoded bodies",
        category: "PARSING",
    },
    {
        title: "helmet()",
        description: "hardening HTTP headers (CSP, HSTS, X-Frame-Options)",
        category: "SECURITY",
    },
    {
        title: "cors({...})",
        description: "origin allowlist, credentials: true for the cookie",
        category: "SECURITY",
    },
    {
        title: "morgan('dev', { skip: () => isTest })",
        description: "request logger",
        category: "LOGGING",
    },
    {
        title: "globalLimiter",
        description: "per IP, every route: a volume cap before any handler runs",
        category: "SECURITY",
    },
    {
        title: "cookieParser()",
        description: "turns the Cookie header into req.cookies",
        category: "PARSING",
    },
    {
        title: "routers",
        description: "/auth → authRouter · /entries → entryRouter (authentication first)",
        category: "ROUTING",
    },
];

function Slider({ activeSlideItemIndex }: { activeSlideItemIndex?: number }) {
    const sliderRef = useRef<HTMLDivElement>(null);
    const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
    const [pulseTop, setPulseTop] = useState(0);

    useLayoutEffect(() => {
        const measure = () => {
            if (!activeSlideItemIndex) return;
            const item = itemRefs.current[activeSlideItemIndex - 1];
            if (!item) return;
            setPulseTop(item.offsetTop + item.offsetHeight / 2);
        };

        measure();
        window.addEventListener("resize", measure);
        return () => window.removeEventListener("resize", measure);
    }, [activeSlideItemIndex]);

    return (
        <div className="slider" ref={sliderRef}>
            <span className="slider-pulse" style={{
                top: pulseTop,
                opacity: activeSlideItemIndex ? 1 : 0
            }}></span>
            {stages.map((stage, index) => (
                <div className={clsx("slider-item", {
                    "active-slider-item": activeSlideItemIndex && index === activeSlideItemIndex - 1,
                    "inactive-slider-item": activeSlideItemIndex && index !== activeSlideItemIndex - 1
                })} data-category={stage.category} key={stage.title}
                    ref={(el) => { itemRefs.current[index] = el; }}>
                    <span className="slider-item-dot"></span>
                    <span className="slider-item-left">
                        <span className="slider-item-title">{stage.title}</span>
                        <span className="slider-item-description">{stage.description}</span>
                    </span>

                    <span className="slider-item-category">{stage.category}</span>
                </div>
            ))}
        </div>
    );
}

function ButtonSideTabs() {
    return (
        <div className="button-side-tabs">
            <span>parsing / logging</span>
            <span>security</span>
            <span>routing</span>
        </div>
    );
}

export default function MiddlewarePipeline() {
    const [activeSlideItemIndex, setActiveSlideItemIndex] = useState<number>()

    const handleSendRequest = () => {
        stages.forEach((_, index) => setTimeout(() => {
            setActiveSlideItemIndex(index + 1)
        }, 350 * (index + 1)))

        setTimeout(() => setActiveSlideItemIndex(undefined), 350 * (stages.length + 1));
    };

    return (
        <Sheet
            {...sheetContent}
            id="section-01"
            onClick={handleSendRequest}
            buttonSideTabs={<ButtonSideTabs />}
            eyebrowIcon={<FlowIcon />}
        >
            <Slider activeSlideItemIndex={activeSlideItemIndex} />
        </Sheet>
    );
}